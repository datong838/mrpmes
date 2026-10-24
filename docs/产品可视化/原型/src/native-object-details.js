import {MarketRiskDetails} from './MarketRiskDetails';
import {ImprovementObjectDetails} from './ImprovementObjectDetails';
import {ManagementMetricsDetails} from './ManagementMetricsDetails';
import {ConfigurationObjectDetails} from './ConfigurationObjectDetails';
import {FundsObjectDetails} from './FundsObjectDetails';
import {RecoveryObjectDetails} from './RecoveryObjectDetails';
import {AuthorityObjectDetails} from './AuthorityObjectDetails';
import {OutputObjectDetails} from './OutputObjectDetails';
import {KnowledgeObjectDetails} from './KnowledgeObjectDetails';
import {DocumentObjectDetails} from './DocumentObjectDetails';
import {EnergyAllocationObjectDetails} from './EnergyAllocationObjectDetails';
import {EquipmentCapabilityObjectDetails} from './EquipmentCapabilityObjectDetails';
import {EquipmentRestorationObjectDetails} from './EquipmentRestorationObjectDetails';
import {PayrollDraftObjectDetails} from './PayrollDraftObjectDetails';
import {ExpenseObjectDetails} from './ExpenseObjectDetails';
import {CostObjectDetails} from './CostObjectDetails';
import {PeriodObjectDetails} from './PeriodObjectDetails';
import {InvoiceObjectDetails} from './InvoiceObjectDetails';
import {SettlementObjectDetails} from './SettlementObjectDetails';
import {FulfillmentRiskObjectDetails} from './FulfillmentRiskObjectDetails';
import {TransportObjectDetails} from './TransportObjectDetails';
import {ReceiptObjectDetails} from './ReceiptObjectDetails';
import {PurchaseOrderObjectDetails} from './PurchaseOrderObjectDetails';
import {SupplierQuotationObjectDetails} from './SupplierQuotationObjectDetails';
import {QualityCaseObjectDetails} from './QualityCaseObjectDetails';
import {QualityReleaseObjectDetails} from './QualityReleaseObjectDetails';
import {QualityPlanObjectDetails} from './QualityPlanObjectDetails';
import {ActualObservationObjectDetails} from './ActualObservationObjectDetails';
import {ExecutionObjectDetails} from './ExecutionObjectDetails';
import {ScheduleRemainingObjectDetails} from './ScheduleRemainingObjectDetails';
import {DispatchObjectDetails} from './DispatchObjectDetails';
import {ProductionSourceObjectDetails} from './ProductionSourceObjectDetails';
import {EngineeringEquivalenceObjectDetails} from './EngineeringEquivalenceObjectDetails';
import {SpecificationObjectDetails} from './SpecificationObjectDetails';
import {CustomerConfirmationObjectDetails} from './CustomerConfirmationObjectDetails';
import {OrderChangeObjectDetails} from './OrderChangeObjectDetails';
import {DemandObjectDetails} from './DemandObjectDetails';
import {QuoteObjectDetails} from './QuoteObjectDetails';
import {MoldQualificationObjectDetails} from './MoldQualificationObjectDetails';
import {MoldMaintenanceObjectDetails} from './MoldMaintenanceObjectDetails';
import {MoldCustodyObjectDetails} from './MoldCustodyObjectDetails';
import {ConversionObjectDetails} from './ConversionObjectDetails';
import {SubcontractObjectDetails} from './SubcontractObjectDetails';
import {ScheduleObjectDetails} from './ScheduleObjectDetails';
import {EngineeringBundleObjectDetails} from './EngineeringBundleObjectDetails';
import {EmploymentObjectDetails} from './EmploymentObjectDetails';
import {InventoryBalanceObjectDetails} from './InventoryBalanceObjectDetails';
import {ShopReportObjectDetails} from './ShopReportObjectDetails';
import {QualityObservationObjectDetails} from './QualityObservationObjectDetails';
import {PayrollLiabilityObjectDetails} from './PayrollLiabilityObjectDetails';
import {MaintenanceObjectDetails} from './MaintenanceObjectDetails';
import {StockCountObjectDetails} from './StockCountObjectDetails';
import {EnergyReadingObjectDetails} from './EnergyReadingObjectDetails';
import {OrderObjectDetails} from './OrderObjectDetails';
import {ShipmentObjectDetails} from './ShipmentObjectDetails';
import {PaymentObjectDetails} from './PaymentObjectDetails';
const components={
 'authority-grains-v1':AuthorityObjectDetails,'recovery-grains-v1':RecoveryObjectDetails,'funds-grains-v1':FundsObjectDetails,'configuration-grains-v1':ConfigurationObjectDetails,'management-metrics-v1':ManagementMetricsDetails,'improvement-grains-v1':ImprovementObjectDetails,'market-risk-grains-v1':MarketRiskDetails,
 'output-grains-v1':OutputObjectDetails,
 'knowledge-grains-v1':KnowledgeObjectDetails,
 'document-grains-v1':DocumentObjectDetails,
 'energy-allocation-grains-v1':EnergyAllocationObjectDetails,
 'equipment-capability-grains-v1':EquipmentCapabilityObjectDetails,
 'equipment-restoration-grains-v1':EquipmentRestorationObjectDetails,
 'payroll-draft-grains-v1':PayrollDraftObjectDetails,
 'expense-grains-v1':ExpenseObjectDetails,
 'cost-grains-v1':CostObjectDetails,
 'period-grains-v1':PeriodObjectDetails,
 'invoice-grains-v1':InvoiceObjectDetails,
 'settlement-grains-v1':SettlementObjectDetails,
 'fulfillment-risk-grains-v1':FulfillmentRiskObjectDetails,
 'transport-grains-v1':TransportObjectDetails,
 'receipt-grains-v1':ReceiptObjectDetails,
 'purchase-order-grains-v1':PurchaseOrderObjectDetails,
 'supplier-quotation-grains-v1':SupplierQuotationObjectDetails,
 'quality-case-grains-v1':QualityCaseObjectDetails,
 'quality-release-grains-v1':QualityReleaseObjectDetails,
 'quality-plan-grains-v1':QualityPlanObjectDetails,
 'actual-observation-grains-v1':ActualObservationObjectDetails,
 'execution-grains-v1':ExecutionObjectDetails,
 'schedule-remaining-grains-v1':ScheduleRemainingObjectDetails,
 'dispatch-grains-v1':DispatchObjectDetails,
 'production-source-grains-v1':ProductionSourceObjectDetails,
 'engineering-equivalence-grains-v1':EngineeringEquivalenceObjectDetails,
 'specification-grains-v1':SpecificationObjectDetails,
 'customer-confirmation-grains-v1':CustomerConfirmationObjectDetails,
 'order-change-grains-v1':OrderChangeObjectDetails,
 'demand-grains-v1':DemandObjectDetails,
 'quote-grains-v1':QuoteObjectDetails,
 'mold-qualification-grains-v1':MoldQualificationObjectDetails,
 'mold-maintenance-grains-v1':MoldMaintenanceObjectDetails,
 'mold-custody-grains-v1':MoldCustodyObjectDetails,
 'conversion-grains-v1':ConversionObjectDetails,
 'subcontract-grains-v1':SubcontractObjectDetails,
 'schedule-grains-v1':ScheduleObjectDetails,
 'engineering-bundle-grains-v1':EngineeringBundleObjectDetails,
 'employment-grains-v1':EmploymentObjectDetails,
 'inventory-balance-grains-v1':InventoryBalanceObjectDetails,
 'shop-report-grains-v1':ShopReportObjectDetails,
 'quality-observation-grains-v1':QualityObservationObjectDetails,
 'payroll-liability-grains-v1':PayrollLiabilityObjectDetails,
 'maintenance-grains-v1':MaintenanceObjectDetails,
 'stock-count-grains-v1':StockCountObjectDetails,
 'energy-reading-grains-v1':EnergyReadingObjectDetails,
 'order-grains-v1':OrderObjectDetails,
 'warehouse-shipment-grains-v1':ShipmentObjectDetails,
 'payment-grains-v1':PaymentObjectDetails,
};
export function nativeObjectDetailComponent(kind){return Object.hasOwn(components,kind)?components[kind]:null}
