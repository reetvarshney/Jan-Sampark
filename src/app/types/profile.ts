export interface FormData {
  fullName: string;
  gender: string;
  age: number;
  state: string;
  city: string;
  occupation: string;
  incomeLevel: number;
  bplStatus: string;
  category: string;
  specialStatus: Record<string, boolean>;
  helpDescription: string;
}
