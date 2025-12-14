export enum ConsortiumType {
  AUTO = 'Automóvel',
  REAL_ESTATE = 'Imóvel',
  SERVICE = 'Serviços'
}

export interface SimulationState {
  type: ConsortiumType;
  creditValue: number;
  months: number;
  adminFeePercent: number; // Total fee percentage over the period
  adminFeeAnticipationPercent?: number; // % of Credit Value to pay upfront in the 1st installment
  reserveFundPercent: number;
  insuranceMonthlyPercent: number; // Taxa de seguro mensal
  // Bid configurations
  freeBidValue: number; // Lance livre em R$
  embeddedBidPercent: number; // Lance embutido em %
  // Contact Info
  clientName: string;
  consultantName: string;
  consultantPhone: string;
  // Branding
  companyName: string;
  logoUrl: string | null;
}

export interface CalculationResult {
  monthlyInstallment: number; // 1ª Parcela (pode incluir antecipação)
  standardMonthlyInstallment: number; // Demais parcelas (2ª em diante)
  totalPaid: number;
  totalFees: number;
  totalCostPercent: number;
  
  monthlyInsurance: number;
  totalInsurance: number;

  // Post-bid results
  bidValueTotal: number;
  embeddedBidValue: number;
  netCredit: number; // Crédito na mão (Crédito - Lance Embutido)
  
  // Scenarios
  scenarioReduceInstallment: {
    newInstallment: number;
    newMonths: number;
  };
  scenarioReduceTerm: {
    newInstallment: number;
    newMonths: number;
  };
}

export interface AIAnalysisResult {
  advice: string;
  loading: boolean;
  error: string | null;
}

export interface SavedSimulation {
  id: string;
  name: string;
  date: string;
  state: SimulationState;
}