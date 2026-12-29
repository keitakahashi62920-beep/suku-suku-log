export type Kind = "milk" | "omutsu" | "growth";

export type Screen = "history" | Kind;

export type Kid = { id: number; name: string };

export type CareKind = Exclude<Kind, "growth">;

export type Care = { id: number; type: CareKind; amount_milk: number | null; recorded_at: string };

export type Growth = { id: number; weight: string; height: string; recorded_at: string };

export type RecordsData = {
  kids: Kid[];
  selected: number | null;
  care: Care[];
  growth: Growth[];
  lastMilk: Care | null;
  lastDiaper: Care | null;
};

export type AuthMode = "login" | "register";

export type AuthValues = { name: string; email: string; password: string; confirmPassword: string };

export type ChildValues = { name: string; birthdate: string };

export type RecordValues = { datetime: string; amount: string; weight: string; height: string };
