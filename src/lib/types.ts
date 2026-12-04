export type Role = "admin" | "member";
export type MembershipStatus = "inactive" | "active" | "expired" | "suspended";

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  is_active: boolean;
  last_seen_at: string | null;
  created_at: string;
};

export type Membership = {
  user_id: string;
  status: MembershipStatus;
  plan: string;
  activated_at: string | null;
  expires_at: string | null;
  note: string | null;
};

export type ProductSlug = "excel" | "accounting" | "career";

export type Product = {
  slug: ProductSlug;
  name: string;
  tagline: string | null;
  description: string | null;
  price: number;
  access_days: number | null;
  is_for_sale: boolean;
  sort_order: number;
};

export type AccessStatus = "active" | "expired" | "suspended";

export type ProductAccess = {
  user_id: string;
  product: ProductSlug;
  status: AccessStatus;
  source: "payment" | "admin";
  activated_at: string;
  expires_at: string | null;
  activated_by: string | null;
  order_id: string | null;
  note: string | null;
};

export type OrderStatus = "pending" | "paid" | "expired" | "failed";

export type Order = {
  id: string;
  user_id: string;
  product: ProductSlug;
  amount: number;
  status: OrderStatus;
  provider: string;
  provider_invoice_id: string | null;
  invoice_url: string | null;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string;
};

export type Category = {
  id: string;
  product: ProductSlug;
  slug: string;
  name: string;
  description: string | null;
  kind: "document" | "learning";
  icon: string | null;
  sort_order: number;
};

export type FileType = "docx" | "pdf" | "pptx" | "xlsx" | "gdocs" | "link" | "video";

export type CareerDocument = {
  id: string;
  product: ProductSlug;
  category_id: string | null;
  title: string;
  description: string | null;
  file_type: FileType;
  language: "id" | "en" | "id-en" | null;
  file_path: string | null;
  external_url: string | null;
  preview_path: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type LearningMaterial = {
  id: string;
  product: ProductSlug;
  category_id: string | null;
  slug: string;
  title: string;
  summary: string | null;
  content: string;
  read_minutes: number;
  is_published: boolean;
  sort_order: number;
};

export type QuestionCategory = "hr" | "user" | "fresh_graduate" | "internship" | "behavioral" | "sulit";

export type InterviewQuestion = {
  id: string;
  category: QuestionCategory;
  question: string;
  sample_answer: string | null;
  tips: string | null;
  is_published: boolean;
  sort_order: number;
};

export type ProgressItemType = "document" | "material" | "question" | "checklist";

export type UserProgress = {
  user_id: string;
  item_type: ProgressItemType;
  item_id: string;
  item_title: string | null;
  completed: boolean;
  completed_at: string | null;
  last_opened_at: string;
};

export type JobStatus = "wishlist" | "applied" | "under_review" | "interview" | "accepted" | "rejected";

export type JobApplication = {
  id: string;
  user_id: string;
  company_name: string;
  position: string;
  applied_date: string | null;
  source: string | null;
  status: JobStatus;
  interview_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type InterviewSchedule = {
  id: string;
  application_id: string | null;
  company_name: string | null;
  position: string | null;
  scheduled_at: string;
  notes: string | null;
};

export type ActivityLog = {
  id: number;
  user_id: string | null;
  action: string;
  detail: Record<string, unknown>;
  created_at: string;
};

export type AffiliateStatus = "pending" | "approved" | "rejected" | "suspended";

export type Affiliate = {
  user_id: string;
  code: string;
  status: AffiliateStatus;
  commission_percent: number | null;
  payout_method: "bank" | "ewallet" | null;
  payout_provider: string | null;
  payout_account: string | null;
  payout_name: string | null;
  promo_note: string | null;
  admin_note: string | null;
  approved_at: string | null;
  created_at: string;
};

export type AffiliateSettings = { commission_percent: number; min_payout: number; is_open: boolean };

export type AffiliateCommission = {
  id: string;
  affiliate_id: string;
  order_id: string;
  product: ProductSlug;
  order_amount: number;
  percent: number;
  amount: number;
  status: "unpaid" | "paid" | "cancelled";
  payout_id: string | null;
  created_at: string;
};

export type AffiliatePayout = { id: string; affiliate_id: string; amount: number; transfer_note: string | null; paid_at: string };
