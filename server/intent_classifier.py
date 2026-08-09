"""
Intent classification: optional DistilBERT 
"""

from __future__ import annotations

import csv
import json
import os
from pathlib import Path
from typing import Any

from datasets_csv import _data_dir


def _env_bert_enabled() -> bool:
    for key in ("JAN_SAMPARK_ENABLE_BERT_INTENT", "COMMUNITY_ASSISTANT_ENABLE_BERT_INTENT"):
        v = os.environ.get(key, "").strip().lower()
        if v in ("1", "true", "yes", "on"):
            return True
    return False


class _IntentDataset:
    """Torch Dataset — defined only when training; see train()."""

    def __init__(self, texts, labels, tokenizer, max_len: int = 64):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, idx):
        import torch

        enc = self.tokenizer(
            self.texts[idx],
            max_length=self.max_len,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        return {
            "input_ids": enc["input_ids"].squeeze(0),
            "attention_mask": enc["attention_mask"].squeeze(0),
            "labels": torch.tensor(self.labels[idx], dtype=torch.long),
        }


class IntentClassifier:
    MODEL_SUBDIR = "models/bert_intent"

    def __init__(self, data_path: Path | None = None, load_model: bool | None = None):
        self.data_path = data_path if data_path is not None else _data_dir()
        self.is_trained = False
        self.intent_keywords: dict[str, list[str]] = {}
        self.intent_mapping: dict[str, dict[str, str]] = {}

        self.tokenizer = None
        self.model = None
        self.label2id: dict[str, int] = {}
        self.id2label: dict[int, str] = {}
        self.device = None

        self.server_root = Path(__file__).resolve().parent
        self.model_dir = self.server_root / self.MODEL_SUBDIR

        self.load_intent_keywords()
        self.load_intent_mapping()

        if load_model is None:
            load_model = _env_bert_enabled()

        if not load_model:
            print(
                "Intent classifier: DistilBERT skipped (keyword mode). "
                "Set JAN_SAMPARK_ENABLE_BERT_INTENT=1 and install requirements-bert.txt to enable."
            )
            return

        if not self._load_model():
            ok = self.train()
            if not ok:
                print("Intent classifier: training/load failed; using keyword fallback only.")

    @property
    def model_path(self) -> Path:
        return self.model_dir

    def load_intent_keywords(self) -> None:
        path = self.data_path / "intent_keywords.csv"
        if not path.is_file():
            print(f"Intent keywords not found: {path}")
            return
        try:
            with path.open(encoding="utf-8-sig", newline="") as f:
                for row in csv.DictReader(f):
                    name = (row.get("intent_name") or row.get("Intent_Name") or "").strip()
                    raw_kw = row.get("keywords") or row.get("Keywords") or ""
                    if not name:
                        continue
                    self.intent_keywords[name] = [k.strip() for k in raw_kw.split(",") if k.strip()]
            print(f"Loaded keywords for {len(self.intent_keywords)} intents")
        except Exception as e:
            print(f"Error loading intent keywords: {e}")

    def load_intent_mapping(self) -> None:
        path = self.data_path / "intent_mapping.csv"
        if not path.is_file():
            print("No intent_mapping.csv — using defaults")
            self._create_default_mapping()
            return
        try:
            with path.open(encoding="utf-8-sig", newline="") as f:
                for row in csv.DictReader(f):
                    name = (row.get("intent_name") or "").strip()
                    if not name:
                        continue
                    self.intent_mapping[name] = {
                        "department": (row.get("department") or "").strip(),
                        "portal_link": (row.get("portal_link") or "").strip(),
                        "helpline": (row.get("helpline") or "").strip(),
                    }
            print(f"Loaded mapping for {len(self.intent_mapping)} intents")
        except Exception as e:
            print(f"Intent mapping load error: {e}")
            self._create_default_mapping()

    def _create_default_mapping(self) -> None:
        self.intent_mapping = {
            "scheme_agriculture": {
                "department": "Agriculture Department",
                "portal_link": "https://pmkisan.gov.in",
                "helpline": "155261",
            },
            "scheme_healthcare": {
                "department": "Health Department",
                "portal_link": "https://pmjay.gov.in",
                "helpline": "14555",
            },
            "scheme_education": {
                "department": "Education Department",
                "portal_link": "https://scholarships.gov.in",
                "helpline": "1800-111-555",
            },
            "scheme_housing": {
                "department": "Housing Department",
                "portal_link": "https://pmaymis.gov.in",
                "helpline": "1800-11-3377",
            },
            "scheme_business": {
                "department": "MSME / Banking",
                "portal_link": "https://www.standupmitra.in",
                "helpline": "1800-180-1111",
            },
            "complaint_electricity": {
                "department": "Power Utility",
                "portal_link": "https://www.india.gov.in",
                "helpline": "1912",
            },
            "complaint_water": {
                "department": "Water / Jal Board",
                "portal_link": "https://jal.gov.in",
                "helpline": "1916",
            },
            "info_general": {
                "department": "General Administration",
                "portal_link": "https://www.india.gov.in",
                "helpline": "1800-11-3377",
            },
        }
        print("Using default intent mapping")

    def train(self) -> bool:
        try:
            import pandas as pd
            import torch
            from torch.utils.data import DataLoader
            from transformers import (
                DistilBertForSequenceClassification,
                DistilBertTokenizer,
                get_linear_schedule_with_warmup,
            )
        except ImportError as e:
            print(f"BERT training skipped (missing dependency): {e}")
            return False

        csv_path = self.data_path / "training_data.csv"
        if not csv_path.is_file():
            print(f"No training_data.csv at {csv_path}")
            return False

        try:
            df = pd.read_csv(csv_path)
            if "is_active" in df.columns:
                df = df[df["is_active"] == 1]
            if len(df) == 0:
                print("No active training rows")
                return False

            texts = df["complaint_text"].astype(str).tolist()
            raw_labels = df["intent"].astype(str).tolist()

            unique_labels = sorted(set(raw_labels))
            self.label2id = {lbl: idx for idx, lbl in enumerate(unique_labels)}
            self.id2label = {idx: lbl for lbl, idx in self.label2id.items()}
            labels = [self.label2id[l] for l in raw_labels]
            num_labels = len(unique_labels)

            print(f"Training DistilBERT on {len(texts)} samples, {num_labels} intents …")

            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            self.tokenizer = DistilBertTokenizer.from_pretrained("distilbert-base-uncased")
            self.model = DistilBertForSequenceClassification.from_pretrained(
                "distilbert-base-uncased",
                num_labels=num_labels,
            ).to(self.device)

            dataset = _IntentDataset(texts, labels, self.tokenizer, max_len=64)
            loader = DataLoader(dataset, batch_size=8, shuffle=True)

            optimizer = torch.optim.AdamW(self.model.parameters(), lr=2e-5, weight_decay=0.01)
            total_steps = len(loader) * 5
            scheduler = get_linear_schedule_with_warmup(
                optimizer, num_warmup_steps=0, num_training_steps=total_steps
            )

            self.model.train()
            for epoch in range(5):
                total_loss = 0.0
                for batch in loader:
                    optimizer.zero_grad()
                    input_ids = batch["input_ids"].to(self.device)
                    attention_mask = batch["attention_mask"].to(self.device)
                    lbl = batch["labels"].to(self.device)
                    outputs = self.model(input_ids=input_ids, attention_mask=attention_mask, labels=lbl)
                    loss = outputs.loss
                    loss.backward()
                    torch.nn.utils.clip_grad_norm_(self.model.parameters(), 1.0)
                    optimizer.step()
                    scheduler.step()
                    total_loss += loss.item()
                avg_loss = total_loss / max(len(loader), 1)
                print(f"  Epoch {epoch + 1}/5  loss={avg_loss:.4f}")

            self.is_trained = True
            self.model.eval()
            self._save_model()
            print("DistilBERT intent classifier trained & saved")
            return True
        except Exception as e:
            print(f"Training failed: {e}")
            import traceback

            traceback.print_exc()
            self.model = None
            self.tokenizer = None
            self.is_trained = False
            return False

    def _save_model(self) -> None:
        if self.model is None or self.tokenizer is None:
            return
        self.model_dir.mkdir(parents=True, exist_ok=True)
        self.model.save_pretrained(self.model_dir)
        self.tokenizer.save_pretrained(self.model_dir)
        with open(self.model_dir / "label_map.json", "w", encoding="utf-8") as f:
            json.dump(
                {
                    "label2id": self.label2id,
                    "id2label": {str(k): v for k, v in self.id2label.items()},
                },
                f,
            )
        print(f"Model saved to {self.model_dir}/")

    def _load_model(self) -> bool:
        label_map_path = self.model_dir / "label_map.json"
        if not self.model_dir.is_dir() or not label_map_path.is_file():
            return False
        try:
            import torch
            from transformers import DistilBertForSequenceClassification, DistilBertTokenizer

            with open(label_map_path, encoding="utf-8") as f:
                maps = json.load(f)
            self.label2id = maps["label2id"]
            self.id2label = {int(k): v for k, v in maps["id2label"].items()}

            self.tokenizer = DistilBertTokenizer.from_pretrained(str(self.model_dir))
            self.model = DistilBertForSequenceClassification.from_pretrained(str(self.model_dir))
            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            self.model = self.model.to(self.device)
            self.model.eval()
            self.is_trained = True
            print(f"Loaded DistilBERT from {self.model_dir} ({len(self.label2id)} labels)")
            return True
        except Exception as e:
            print(f"Could not load saved BERT model: {e}")
            self.model = None
            self.tokenizer = None
            self.is_trained = False
            return False

    def predict_with_bert(self, text: str) -> tuple[str | None, float]:
        if not self.is_trained or self.model is None or self.tokenizer is None:
            return None, 0.0
        try:
            import torch

            self.model.eval()
            enc = self.tokenizer(
                text, max_length=64, padding="max_length", truncation=True, return_tensors="pt"
            )
            input_ids = enc["input_ids"].to(self.device)
            attention_mask = enc["attention_mask"].to(self.device)
            with torch.no_grad():
                outputs = self.model(input_ids=input_ids, attention_mask=attention_mask)
            logits = outputs.logits[0]
            probs = torch.softmax(logits, dim=-1)
            confidence, pred_idx = probs.max(dim=-1)
            intent = self.id2label.get(pred_idx.item(), "info_general")
            return intent, float(confidence.item())
        except Exception as e:
            print(f"BERT prediction error: {e}")
            return None, 0.0

    def predict_with_keywords(self, text: str) -> tuple[str, float]:
        text_lower = text.lower()
        best_match: str | None = None
        best_score = 0
        for intent, keywords in self.intent_keywords.items():
            score = sum(1 for kw in keywords if kw.lower() in text_lower)
            if score > best_score:
                best_score = score
                best_match = intent
        if best_match and best_score > 0:
            confidence = min(0.9, 0.5 + (best_score / 10))
            return best_match, confidence
        return "info_general", 0.3

    def predict(self, text: str) -> tuple[str, float]:
        intent_bert, conf_bert = self.predict_with_bert(text)
        if intent_bert and conf_bert > 0.4:
            return intent_bert, conf_bert

        intent_kw, conf_kw = self.predict_with_keywords(text)
        if intent_bert and conf_bert > conf_kw:
            return intent_bert, conf_bert
        return intent_kw, conf_kw

    def get_intent_info(self, intent_name: str) -> dict[str, str]:
        return self.intent_mapping.get(
            intent_name,
            {
                "department": "General Administration",
                "portal_link": "https://www.india.gov.in",
                "helpline": "1800-11-3377",
            },
        )


_classifier: IntentClassifier | None = None


def get_intent_classifier() -> IntentClassifier:
    global _classifier
    if _classifier is None:
        _classifier = IntentClassifier()
    return _classifier
