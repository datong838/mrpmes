import {useWorkspaceState,useWorkspaceSnapshot,useWorkspaceNavigationState} from './shared/WorkspaceSession';
import {DesignReviewProvider,DesignTool}from './shared/DesignReviewTools';
import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { House, Wrench, CalendarBlank, ClipboardText, Cube, ChartBar, ShareNetwork, Tray, GearSix, SidebarSimple, CaretRight, CaretLeft, CaretDown, X, Check, Info, Factory, Buildings, FileText, Users, ShieldCheck, Warning, ArrowRight, Sparkle, MagnifyingGlass, ArrowCounterClockwise, Clock, CheckCircle, Circle, ArrowSquareOut } from '@phosphor-icons/react';
import { tasks, journey, checks, scenarios } from './data/scheduling';
import ContextHint from './shared/ContextHint';
import TaskJourneyWorkspace, {TaskContextBar} from './shared/TaskJourneyView';
import {TaskUnavailable} from './shared/TaskJourney';
import { readTaskRoute } from './shared/taskRoute';
import {BusinessChainNavigation} from './shared/ChainNavigationPanel.jsx';
import {readLogin} from './shared/loginSession.js';
import {domainPaths} from './shared/workspaceFlowData.js';
// 工程包依据面板背后是 3.5MB 的本地契约/实现 JSON（单 methodChecker 就 1.3MB），
// 原来静态打包进主包，导致任何页面首屏都要先下它。改成按需加载，只在打开这两处工位时才取。
const EngineeringPublishedBasisInbox = lazy(() => import('./domains/engineeringBundle/EngineeringPublishedBasisInbox.jsx'));
const SalesReviewOverview = lazy(() => import('./domains/salesReviewOverview/SalesReviewOverview'));
const SalesDemandDemo = lazy(() => import('./domains/salesDemandDemo/SalesDemandDemo'));
const CustomerDemandDraftDemo = lazy(() => import('./domains/customerDemandDraftDemo/CustomerDemandDraftDemo'));
const OrderDeliveryChangeDraftDemo = lazy(() => import('./domains/orderDeliveryChangeDraftDemo/OrderDeliveryChangeDraftDemo'));
const CustomerConfirmDemo = lazy(() => import('./domains/customerConfirmDemo/CustomerConfirmDemo'));
const EndpointOverview = lazy(() => import('./domains/endpointOverview/EndpointOverview'));
const SharedTerminalDemo = lazy(() => import('./domains/sharedTerminalDemo/SharedTerminalDemo'));
const TerminalVersionDemo = lazy(() => import('./domains/terminalVersionDemo/TerminalVersionDemo'));
const SessionExpiryDemo = lazy(() => import('./domains/sessionExpiryDemo/SessionExpiryDemo'));
const MobileApprovalViewDemo = lazy(() => import('./domains/mobileApprovalViewDemo/MobileApprovalViewDemo'));
const DesignOverview = lazy(() => import('./domains/designOverview/DesignOverview'));
const DesignStates = lazy(() => import('./domains/designStates/DesignStates'));
const DesignForms = lazy(() => import('./domains/designForms/DesignForms'));
const DesignAttachments = lazy(() => import('./domains/designAttachments/DesignAttachments'));
const DesignVersions = lazy(() => import('./domains/designVersions/DesignVersions'));
const ProviderOperations = lazy(() => import('./domains/providerOperations/ProviderOperations.jsx'));
const RoleTaskHome = lazy(() => import('./domains/roleTaskHome/RoleTaskHome'));
const SalesTaskRoute = lazy(() => import('./domains/salesTaskRoute/SalesTaskRoute'));
const CollaborationWorkspace = lazy(() => import('./domains/collaboration/CollaborationWorkspace'));
const MessageWorkspace = lazy(() => import('./domains/collaboration/MessageWorkspace'));
const TaskSearch = lazy(() => import('./domains/taskSearch/TaskSearch'));
const PurchaseTaskRoute = lazy(() => import('./domains/purchaseTaskRoute/PurchaseTaskRoute'));
const FinanceTaskRoute = lazy(() => import('./domains/financeTaskRoute/FinanceTaskRoute'));
const QualityTaskRoute = lazy(() => import('./domains/qualityTaskRoute/QualityTaskRoute'));
const DeviceSyncWorkspace = lazy(() => import('./domains/deviceSync/DeviceSyncWorkspace'));
const WarehouseTaskRoute = lazy(() => import('./domains/warehouseTaskRoute/WarehouseTaskRoute'));
const SubcontractCostHandoffDemo = lazy(() => import('./domains/subcontractCostHandoffDemo/SubcontractCostHandoffDemo'));
const SubcontractReworkDemo = lazy(() => import('./domains/subcontractReworkDemo/SubcontractReworkDemo'));
const ProductionAllocationDemo = lazy(() => import('./domains/productionAllocationDemo/ProductionAllocationDemo'));
const SpecEntryDemo = lazy(() => import('./domains/specEntryDemo/SpecEntryDemo'));
const QuoteEntryDemo = lazy(() => import('./domains/quoteEntryDemo/QuoteEntryDemo'));
const OrderBatchPlanningDemo = lazy(() => import('./domains/orderBatchPlanningDemo/OrderBatchPlanningDemo'));
const ReviewQualityWalkthrough = lazy(() => import('./domains/reviewQualityWalkthrough/ReviewQualityWalkthrough'));
const OrderSecondDelivery = lazy(() => import('./domains/orderSecondDelivery/OrderSecondDelivery'));
const MobileNoticeTodo = lazy(() => import('./domains/mobileNoticeTodo/MobileNoticeTodo'));
const TerminalCapabilityFallback = lazy(() => import('./domains/terminalCapabilityFallback/TerminalCapabilityFallback'));
const PurchaseBulkEntry = lazy(() => import('./domains/purchaseBulkEntry/PurchaseBulkEntry'));
const PurchaseTableInteractionDemo = lazy(() => import('./domains/purchaseTableInteractionDemo/PurchaseTableInteractionDemo'));
const PurchaseStepFormDemo = lazy(() => import('./domains/purchaseStepFormDemo/PurchaseStepFormDemo'));
const ProductVersionComparison = lazy(() => import('./domains/productVersionComparison/ProductVersionComparison'));
const OrderChangeHandoff = lazy(() => import('./domains/orderChangeHandoff/OrderChangeHandoff'));
const EquipmentFaultJourney = lazy(() => import('./domains/equipmentFaultJourney/EquipmentFaultJourney'));
const PurchaseDelayHandoff = lazy(() => import('./domains/purchaseDelayHandoff/PurchaseDelayHandoff'));
const QualityExceptionJourney = lazy(() => import('./domains/qualityExceptionJourney/QualityExceptionJourney'));
const ReviewBusinessBrowse = lazy(() => import('./domains/reviewBusinessBrowse/ReviewBusinessBrowse'));
const InterfaceStatesDemo = lazy(() => import('./domains/interfaceStatesDemo/InterfaceStatesDemo'));
const ReviewEquipmentWalkthrough = lazy(() => import('./domains/reviewEquipmentWalkthrough/ReviewEquipmentWalkthrough'));
const ReviewToolingWalkthrough = lazy(() => import('./domains/reviewToolingWalkthrough/ReviewToolingWalkthrough'));
const ReviewFinanceWalkthrough = lazy(() => import('./domains/reviewFinanceWalkthrough/ReviewFinanceWalkthrough'));
const EnergyReviewWalkthrough = lazy(() => import('./domains/energyReviewWalkthrough/EnergyReviewWalkthrough'));
const ReviewPurchaseSubcontract = lazy(() => import('./domains/reviewPurchaseSubcontract/ReviewPurchaseSubcontract'));
const PeopleReviewWalkthrough = lazy(() => import('./domains/peopleReviewWalkthrough/PeopleReviewWalkthrough'));
const KnowledgeTaskDemo = lazy(() => import('./domains/knowledgeTaskDemo/KnowledgeTaskDemo'));
const OrderAssistCompare = lazy(() => import('./domains/orderAssistCompare/OrderAssistCompare'));
const ReportCapabilityDemo = lazy(() => import('./domains/reportCapabilityDemo/ReportCapabilityDemo'));
const CrossDeviceHandoffDemo = lazy(() => import('./domains/crossDeviceHandoffDemo/CrossDeviceHandoffDemo'));
const MobileTaskHandoffDraftDemo = lazy(() => import('./domains/mobileTaskHandoffDraftDemo/MobileTaskHandoffDraftDemo'));
const TerminalSyncRecordsDemo = lazy(() => import('./domains/terminalSyncRecordsDemo/TerminalSyncRecordsDemo'));
const SharedDraftHandoffDemo = lazy(() => import('./domains/sharedDraftHandoffDemo/SharedDraftHandoffDemo'));
const SyncReviewDemo = lazy(() => import('./domains/syncReviewDemo/SyncReviewDemo'));
const ManagementDeliveryRiskDemo = lazy(() => import('./domains/managementDeliveryRiskDemo/ManagementDeliveryRiskDemo'));
const DeliveryRiskDraftDemo = lazy(() => import('./domains/deliveryRiskDraftDemo/DeliveryRiskDraftDemo'));
const ImprovementVerificationDraftDemo = lazy(() => import('./domains/improvementVerificationDraftDemo/ImprovementVerificationDraftDemo'));
const MobileImprovementProgressDemo = lazy(() => import('./domains/mobileImprovementProgressDemo/MobileImprovementProgressDemo'));
const AluminiumExposureDemo = lazy(() => import('./domains/aluminiumExposureDemo/AluminiumExposureDemo'));
const RuleReviewDemo = lazy(() => import('./domains/ruleReviewDemo/RuleReviewDemo'));
const PurchaseRuleSimulationDemo = lazy(() => import('./domains/purchaseRuleSimulationDemo/PurchaseRuleSimulationDemo'));
const ReportColumnsDraftDemo = lazy(() => import('./domains/reportColumnsDraftDemo/ReportColumnsDraftDemo'));
const MobileDocumentCommentDemo = lazy(() => import('./domains/mobileDocumentCommentDemo/MobileDocumentCommentDemo'));
const ReportOutputReviewDemo = lazy(() => import('./domains/reportOutputReviewDemo/ReportOutputReviewDemo'));
const EquipmentAvailabilityDemo = lazy(() => import('./domains/equipmentAvailabilityDemo/EquipmentAvailabilityDemo'));
const MobileRepairDraftDemo = lazy(() => import('./domains/mobileRepairDraftDemo/MobileRepairDraftDemo'));
const MeterReadingDemo = lazy(() => import('./domains/meterReadingDemo/MeterReadingDemo'));
const EmployeeQualificationDemo = lazy(() => import('./domains/employeeQualificationDemo/EmployeeQualificationDemo'));
const MobilePayrollQuestionDemo = lazy(() => import('./domains/mobilePayrollQuestionDemo/MobilePayrollQuestionDemo'));
const PayrollReviewDemo = lazy(() => import('./domains/payrollReviewDemo/PayrollReviewDemo'));
const PeriodReopenDemo = lazy(() => import('./domains/periodReopenDemo/PeriodReopenDemo'));
const CostCompletenessDemo = lazy(() => import('./domains/costCompletenessDemo/CostCompletenessDemo'));
const ForeignCurrencyMatchDemo = lazy(() => import('./domains/foreignCurrencyMatchDemo/ForeignCurrencyMatchDemo'));
const MobileCashHandoffDemo = lazy(() => import('./domains/mobileCashHandoffDemo/MobileCashHandoffDemo'));
const CashForecastReviewDemo = lazy(() => import('./domains/cashForecastReviewDemo/CashForecastReviewDemo'));
const InvoiceHistoryDemo = lazy(() => import('./domains/invoiceHistoryDemo/InvoiceHistoryDemo'));
const MobileExpenseDraftDemo = lazy(() => import('./domains/mobileExpenseDraftDemo/MobileExpenseDraftDemo'));
const SettlementSourcesDemo = lazy(() => import('./domains/settlementSourcesDemo/SettlementSourcesDemo'));
const MoldUsageDemo = lazy(() => import('./domains/moldUsageDemo/MoldUsageDemo'));
const MobileMoldHandoffDemo = lazy(() => import('./domains/mobileMoldHandoffDemo/MobileMoldHandoffDemo'));
const MoldRetirementDemo = lazy(() => import('./domains/moldRetirementDemo/MoldRetirementDemo'));
const MobilePickDemo = lazy(() => import('./domains/mobilePickDemo/MobilePickDemo'));
const TransportHandoffDemo = lazy(() => import('./domains/transportHandoffDemo/TransportHandoffDemo'));
const FreightHandoffDemo = lazy(() => import('./domains/freightHandoffDemo/FreightHandoffDemo'));
const WarehouseMobileReceivingDemo = lazy(() => import('./domains/warehouseMobileReceivingDemo/WarehouseMobileReceivingDemo'));
const InventoryReservationDemo = lazy(() => import('./domains/inventoryReservationDemo/InventoryReservationDemo'));
const StocktakeVarianceDemo = lazy(() => import('./domains/stocktakeVarianceDemo/StocktakeVarianceDemo'));
const SubcontractQualityDemo = lazy(() => import('./domains/subcontractQualityDemo/SubcontractQualityDemo'));
const SubcontractAgreementDemo = lazy(() => import('./domains/subcontractAgreementDemo/SubcontractAgreementDemo'));
const SubcontractDifferenceDemo = lazy(() => import('./domains/subcontractDifferenceDemo/SubcontractDifferenceDemo'));
const PurchaseQuoteCompareDemo = lazy(() => import('./domains/purchaseQuoteCompareDemo/PurchaseQuoteCompareDemo'));
const PurchaseOrderDraftDemo = lazy(() => import('./domains/purchaseOrderDraftDemo/PurchaseOrderDraftDemo'));
const QualityDispositionSplitDemo = lazy(() => import('./domains/qualityDispositionSplitDemo/QualityDispositionSplitDemo'));
const QualityExemptionDemo = lazy(() => import('./domains/qualityExemptionDemo/QualityExemptionDemo'));
const ShopMaterialUseDemo = lazy(() => import('./domains/shopMaterialUseDemo/ShopMaterialUseDemo'));
const LaborEntryDemo = lazy(() => import('./domains/laborEntryDemo/LaborEntryDemo'));
const ResourceLoadDemo = lazy(() => import('./domains/resourceLoadDemo/ResourceLoadDemo'));
const ScheduleReviewDemo = lazy(() => import('./domains/scheduleReviewDemo/ScheduleReviewDemo'));
const DemandConversionDemo = lazy(() => import('./domains/demandConversionDemo/DemandConversionDemo'));
const QuoteReviewDemo = lazy(() => import('./domains/quoteReviewDemo/QuoteReviewDemo'));
const TaskPreparationDemo = lazy(() => import('./domains/taskPreparationDemo/TaskPreparationDemo'));
const RoleTodoBrowseDemo = lazy(() => import('./domains/roleTodoBrowseDemo/RoleTodoBrowseDemo'));
const IncomingHandoffRouteDemo = lazy(() => import('./domains/incomingHandoffRouteDemo/IncomingHandoffRouteDemo'));
const TaskHandoffTimelineDemo = lazy(() => import('./domains/taskHandoffTimelineDemo/TaskHandoffTimelineDemo'));
const WarehouseSelectorReview = lazy(() => import('./domains/warehouseSelectorReview/WarehouseSelectorReview'));
const ResourceSelectorReview = lazy(() => import('./domains/resourceSelectorReview/ResourceSelectorReview'));
const CustomerSelectorReview = lazy(() => import('./domains/customerSelectorReview/CustomerSelectorReview'));
const SupplierSelectorReview = lazy(() => import('./domains/supplierSelectorReview/SupplierSelectorReview'));
const MaterialSelectorReview = lazy(() => import('./domains/materialSelectorReview/MaterialSelectorReview'));
const QuantityUnitReview = lazy(() => import('./domains/quantityUnitReview/QuantityUnitReview'));
const RuleUsageDemo = lazy(() => import('./domains/ruleUsageDemo/RuleUsageDemo'));
const KnowledgeScopeDemo = lazy(() => import('./domains/knowledgeScopeDemo/KnowledgeScopeDemo'));
const MultiWindowDraftDemo = lazy(() => import('./domains/multiWindowDraftDemo/MultiWindowDraftDemo'));
const PrintFallbackDemo = lazy(() => import('./domains/printFallbackDemo/PrintFallbackDemo'));
const ExposureReviewDemo = lazy(() => import('./domains/exposureReviewDemo/ExposureReviewDemo'));
const FundPlanCompareDemo = lazy(() => import('./domains/fundPlanCompareDemo/FundPlanCompareDemo'));
const DelegationReviewDemo = lazy(() => import('./domains/delegationReviewDemo/DelegationReviewDemo'));
const ImportPreviewDemo = lazy(() => import('./domains/importPreviewDemo/ImportPreviewDemo'));
const EquipmentMaintenancePlanDemo = lazy(() => import('./domains/equipmentMaintenancePlanDemo/EquipmentMaintenancePlanDemo'));
const EnergySharingDemo = lazy(() => import('./domains/energySharingDemo/EnergySharingDemo'));
const PayrollSourcesDemo = lazy(() => import('./domains/payrollSourcesDemo/PayrollSourcesDemo'));
const PayrollCorrectionDemo = lazy(() => import('./domains/payrollCorrectionDemo/PayrollCorrectionDemo'));
const PersonnelChangeDemo = lazy(() => import('./domains/personnelChangeDemo/PersonnelChangeDemo'));
const PayrollVarianceDemo = lazy(() => import('./domains/payrollVarianceDemo/PayrollVarianceDemo'));
const CostAllocationDemo = lazy(() => import('./domains/costAllocationDemo/CostAllocationDemo'));
const CostHistoryDemo = lazy(() => import('./domains/costHistoryDemo/CostHistoryDemo'));
const BankAccountDemo = lazy(() => import('./domains/bankAccountDemo/BankAccountDemo'));
const PaymentAllocationDemo = lazy(() => import('./domains/paymentAllocationDemo/PaymentAllocationDemo'));
const SettlementSourceDemo = lazy(() => import('./domains/settlementSourceDemo/SettlementSourceDemo'));
const TaxComparisonDemo = lazy(() => import('./domains/taxComparisonDemo/TaxComparisonDemo'));
const MoldTrialDemo = lazy(() => import('./domains/moldTrialDemo/MoldTrialDemo'));
const MoldRepairDemo = lazy(() => import('./domains/moldRepairDemo/MoldRepairDemo'));
const ShippingPickDemo = lazy(() => import('./domains/shippingPickDemo/ShippingPickDemo'));
const DeliveryReturnDemo = lazy(() => import('./domains/deliveryReturnDemo/DeliveryReturnDemo'));
const SubcontractDirectDemo = lazy(() => import('./domains/subcontractDirectDemo/SubcontractDirectDemo'));
const SubcontractMaterialsDemo = lazy(() => import('./domains/subcontractMaterialsDemo/SubcontractMaterialsDemo'));
const PurchaseApprovalDemo = lazy(() => import('./domains/purchaseApprovalDemo/PurchaseApprovalDemo'));
const PurchaseRevisionDemo = lazy(() => import('./domains/purchaseRevisionDemo/PurchaseRevisionDemo'));
const QualityStandardsDemo = lazy(() => import('./domains/qualityStandardsDemo/QualityStandardsDemo'));
const InspectionMeasurementReviewDemo = lazy(() => import('./domains/inspectionMeasurementReviewDemo/InspectionMeasurementReviewDemo'));
const QualityExceptionFollowupDemo = lazy(() => import('./domains/qualityExceptionFollowupDemo/QualityExceptionFollowupDemo'));
const InspectionSamplingArrangementDemo = lazy(() => import('./domains/inspectionSamplingArrangementDemo/InspectionSamplingArrangementDemo'));
const ComplaintVerificationWorkspace = lazy(() => import('./domains/complaintVerificationWorkspace/ComplaintVerificationWorkspace'));
const PurchaseDemandAllocationDemo = lazy(() => import('./domains/purchaseDemandAllocationDemo/PurchaseDemandAllocationDemo'));
const SupplierDeliveryFollowupWorkspace = lazy(() => import('./domains/supplierDeliveryFollowupWorkspace/SupplierDeliveryFollowupWorkspace'));
const PurchaseOrderReviewDraftDemo = lazy(() => import('./domains/purchaseOrderReviewDraftDemo/PurchaseOrderReviewDraftDemo'));
const PurchaseArrivalDifferenceWorkspace = lazy(() => import('./domains/purchaseArrivalDifferenceWorkspace/PurchaseArrivalDifferenceWorkspace'));
const FactorySelectorReview = lazy(() => import('./domains/factorySelectorReview/FactorySelectorReview'));
const TaskFilterRecoveryWorkspace = lazy(() => import('./domains/taskFilterRecoveryWorkspace/TaskFilterRecoveryWorkspace'));
const CollaborationConversationWorkspace = lazy(() => import('./domains/collaborationConversationWorkspace/CollaborationConversationWorkspace'));
import JourneyDownstream from './shared/JourneyDownstream.jsx';
import {journeyDownstream} from './shared/journeyDownstream.js';
import JourneyReviewMount from './shared/JourneyReviewMount.jsx';
import {journeyStuck} from './shared/journeyStuck.js';
const MesAssistantChat = lazy(() => import('./domains/mesAssistantChat/MesAssistantChat'));
const IncomingInspectionQueueDemo = lazy(() => import('./domains/incomingInspectionQueueDemo/IncomingInspectionQueueDemo'));
const NonconformingDispositionDraftDemo = lazy(() => import('./domains/nonconformingDispositionDraftDemo/NonconformingDispositionDraftDemo'));
const InspectionRetestDemo = lazy(() => import('./domains/inspectionRetestDemo/InspectionRetestDemo'));
const ShopObservationDemo = lazy(() => import('./domains/shopObservationDemo/ShopObservationDemo'));
const ReportAmendDemo = lazy(() => import('./domains/reportAmendDemo/ReportAmendDemo'));
const SchedulingConflictDemo = lazy(() => import('./domains/schedulingConflictDemo/SchedulingConflictDemo'));
const ProductionRemainderDemo = lazy(() => import('./domains/productionRemainderDemo/ProductionRemainderDemo'));
const EngineeringReviewDemo = lazy(() => import('./domains/engineeringReviewDemo/EngineeringReviewDemo'));
const ProcessRouteDraftDemo = lazy(() => import('./domains/processRouteDraftDemo/ProcessRouteDraftDemo'));
const EngineeringImpactReviewDemo = lazy(() => import('./domains/engineeringImpactReviewDemo/EngineeringImpactReviewDemo'));
const MaterialSubstitutionDemo = lazy(() => import('./domains/materialSubstitutionDemo/MaterialSubstitutionDemo'));
const QuoteAdoptionDemo = lazy(() => import('./domains/quoteAdoptionDemo/QuoteAdoptionDemo'));
const OrderChangeScopeDemo = lazy(() => import('./domains/orderChangeScopeDemo/OrderChangeScopeDemo'));
const ReviewPortal = lazy(() => import('./domains/reviewPortal/ReviewPortal'));
const ReviewProductionIndex = lazy(() => import('./domains/reviewProductionIndex/ReviewProductionIndex'));
const ReviewSupportIndex = lazy(() => import('./domains/reviewSupportIndex/ReviewSupportIndex'));
const ReviewWalkthrough = lazy(() => import('./domains/reviewWalkthrough/ReviewWalkthrough'));
const ReviewRoleBrowse = lazy(() => import('./domains/reviewRoleBrowse/ReviewRoleBrowse'));
const ReviewStageBrowse = lazy(() => import('./domains/reviewStageBrowse/ReviewStageBrowse'));
const ReviewOrderWalkthrough = lazy(() => import('./domains/reviewOrderWalkthrough/ReviewOrderWalkthrough'));
const ReviewFactoryWalkthrough = lazy(() => import('./domains/reviewFactoryWalkthrough/ReviewFactoryWalkthrough'));
const OrderAssistDemo = lazy(() => import('./domains/orderAssistDemo/OrderAssistDemo'));
const OutputHistoryDemo = lazy(() => import('./domains/outputHistoryDemo/OutputHistoryDemo'));
const ScanFallbackDemo = lazy(() => import('./domains/scanFallbackDemo/ScanFallbackDemo'));
const OfflineQueueDemo = lazy(() => import('./domains/offlineQueueDemo/OfflineQueueDemo'));
const ManagementMetricsDemo = lazy(() => import('./domains/managementMetricsDemo/ManagementMetricsDemo'));
const ImprovementVerifyDemo = lazy(() => import('./domains/improvementVerifyDemo/ImprovementVerifyDemo'));
const DocumentReviewDemo = lazy(() => import('./domains/documentReviewDemo/DocumentReviewDemo'));
const DocumentRevisionDraftDemo = lazy(() => import('./domains/documentRevisionDraftDemo/DocumentRevisionDraftDemo'));
const KnowledgeArticleDraftDemo = lazy(() => import('./domains/knowledgeArticleDraftDemo/KnowledgeArticleDraftDemo'));
const WikiDraftDemo = lazy(() => import('./domains/wikiDraftDemo/WikiDraftDemo'));
const EquipmentRepairDemo = lazy(() => import('./domains/equipmentRepairDemo/EquipmentRepairDemo'));
const EquipmentFaultDraftDemo = lazy(() => import('./domains/equipmentFaultDraftDemo/EquipmentFaultDraftDemo'));
const EnergyUsageDraftDemo = lazy(() => import('./domains/energyUsageDraftDemo/EnergyUsageDraftDemo'));
const MeterReplacementDemo = lazy(() => import('./domains/meterReplacementDemo/MeterReplacementDemo'));
const PersonnelHistoryDemo = lazy(() => import('./domains/personnelHistoryDemo/PersonnelHistoryDemo'));
const PayslipAppealDemo = lazy(() => import('./domains/payslipAppealDemo/PayslipAppealDemo'));
const CostSourcesDemo = lazy(() => import('./domains/costSourcesDemo/CostSourcesDemo'));
const PeriodReviewDemo = lazy(() => import('./domains/periodReviewDemo/PeriodReviewDemo'));
const CashHandoffDemo = lazy(() => import('./domains/cashHandoffDemo/CashHandoffDemo'));
const BillTrackingDemo = lazy(() => import('./domains/billTrackingDemo/BillTrackingDemo'));
const InvoiceMatchDemo = lazy(() => import('./domains/invoiceMatchDemo/InvoiceMatchDemo'));
const ExpenseReviewDemo = lazy(() => import('./domains/expenseReviewDemo/ExpenseReviewDemo'));
const MoldCustodyDemo = lazy(() => import('./domains/moldCustodyDemo/MoldCustodyDemo'));
const MoldLifeDemo = lazy(() => import('./domains/moldLifeDemo/MoldLifeDemo'));
const WarehouseReceivingDemo = lazy(() => import('./domains/warehouseReceivingDemo/WarehouseReceivingDemo'));
const BlindStocktakeDemo = lazy(() => import('./domains/blindStocktakeDemo/BlindStocktakeDemo'));
const SubcontractReturnDemo = lazy(() => import('./domains/subcontractReturnDemo/SubcontractReturnDemo'));
const AluminiumExchangeDemo = lazy(() => import('./domains/aluminiumExchangeDemo/AluminiumExchangeDemo'));
const PurchaseRequestDemo = lazy(() => import('./domains/purchaseRequestDemo/PurchaseRequestDemo'));
const PurchaseDeliveryDemo = lazy(() => import('./domains/purchaseDeliveryDemo/PurchaseDeliveryDemo'));
const InspectionSamplesDemo = lazy(() => import('./domains/inspectionSamplesDemo/InspectionSamplesDemo'));
const ComplaintMeasuresDemo = lazy(() => import('./domains/complaintMeasuresDemo/ComplaintMeasuresDemo'));
const ShiftHandoffDemo = lazy(() => import('./domains/shiftHandoffDemo/ShiftHandoffDemo'));
const WorkReportDemo = lazy(() => import('./domains/workReportDemo/WorkReportDemo'));
const ShopMaterialPickDraftDemo = lazy(() => import('./domains/shopMaterialPickDraftDemo/ShopMaterialPickDraftDemo'));
const ShiftTaskProgressDemo = lazy(() => import('./domains/shiftTaskProgressDemo/ShiftTaskProgressDemo'));
const ShopStartCheckDemo = lazy(() => import('./domains/shopStartCheckDemo/ShopStartCheckDemo'));
const MobileInspectionDraftDemo = lazy(() => import('./domains/mobileInspectionDraftDemo/MobileInspectionDraftDemo'));
const PlanningReadinessDemo = lazy(() => import('./domains/planningReadinessDemo/PlanningReadinessDemo'));
const ProductionShortageReviewDemo = lazy(() => import('./domains/productionShortageReviewDemo/ProductionShortageReviewDemo'));
const ScheduleCandidateCompareDemo = lazy(() => import('./domains/scheduleCandidateCompareDemo/ScheduleCandidateCompareDemo'));
const DispatchReadDemo = lazy(() => import('./domains/dispatchReadDemo/DispatchReadDemo'));
const EngineeringBomDemo = lazy(() => import('./domains/engineeringBomDemo/EngineeringBomDemo'));
const DrawingSpecDemo = lazy(() => import('./domains/drawingSpecDemo/DrawingSpecDemo'));
const EngineeringTaskRoute = lazy(() => import('./domains/engineeringTaskRoute/EngineeringTaskRoute'));
const PeopleTaskRoute = lazy(() => import('./domains/peopleTaskRoute/PeopleTaskRoute'));
const DocumentTaskRoute = lazy(() => import('./domains/documentTaskRoute/DocumentTaskRoute'));
const EquipmentTaskRoute = lazy(() => import('./domains/equipmentTaskRoute/EquipmentTaskRoute'));
const ManagementTaskRoute = lazy(() => import('./domains/managementTaskRoute/ManagementTaskRoute'));
const ToolingTaskRoute = lazy(() => import('./domains/toolingTaskRoute/ToolingTaskRoute'));
const AdminTaskRoute = lazy(() => import('./domains/adminTaskRoute/AdminTaskRoute'));
const ProductionTaskRoute = lazy(() => import('./domains/productionTaskRoute/ProductionTaskRoute'));
const OrderHandoffDemo = lazy(() => import('./domains/orderHandoffDemo/OrderHandoffDemo'));
const OrderSettlementDemo = lazy(() => import('./domains/orderSettlementDemo/OrderSettlementDemo'));
const OrderBatchReviewDemo = lazy(() => import('./domains/orderBatchReviewDemo/OrderBatchReviewDemo'));
const OrderReceiptFollowupDemo = lazy(() => import('./domains/orderReceiptFollowupDemo/OrderReceiptFollowupDemo'));
const OrderJourney = lazy(() => import('./domains/orderJourney/OrderJourney'));
const OrderPreparation = lazy(() => import('./domains/orderPreparation/OrderPreparation'));
const OrderChangePreview = lazy(() => import('./domains/orderChangePreview/OrderChangePreview'));
const EngineeringChangePreview = lazy(() => import('./domains/engineeringChangePreview/EngineeringChangePreview'));
const CuttingPreview = lazy(() => import('./domains/cuttingPreview/CuttingPreview'));
const QualityDispositionPreview = lazy(() => import('./domains/qualityDispositionPreview/QualityDispositionPreview'));
const SupplierComparison = lazy(() => import('./domains/supplierComparison/SupplierComparison'));
const ExpensePreview = lazy(() => import('./domains/expensePreview/ExpensePreview'));
const ReceivablePreview = lazy(() => import('./domains/receivablePreview/ReceivablePreview'));
const CostComparison = lazy(() => import('./domains/costComparison/CostComparison'));
const EnergyAllocationPreview = lazy(() => import('./domains/energyAllocationPreview/EnergyAllocationPreview'));
const PayslipPreview = lazy(() => import('./domains/payslipPreview/PayslipPreview'));
const ReportPreview = lazy(() => import('./domains/reportPreview/ReportPreview'));
const RuleComparison = lazy(() => import('./domains/ruleComparison/RuleComparison'));
const FundPlanPreview = lazy(() => import('./domains/fundPlanPreview/FundPlanPreview'));
const OrderOutcome = lazy(() => import('./domains/orderOutcome/OrderOutcome'));
const SalesRiskOverview = lazy(() => import('./domains/salesRiskOverview/SalesRiskOverview'));
const ProductionJourney = lazy(() => import('./domains/productionJourney/ProductionJourney'));
const SubcontractJourney = lazy(() => import('./domains/subcontractJourney/SubcontractJourney'));
const ImprovementJourney = lazy(() => import('./domains/improvementJourney/ImprovementJourney'));
const WarehouseJourney = lazy(() => import('./domains/warehouseJourney/WarehouseJourney'));
const TransportPreview = lazy(() => import('./domains/transportPreview/TransportPreview'));
const PlanningJourney = lazy(() => import('./domains/planningJourney/PlanningJourney'));
const PlanningComparison = lazy(() => import('./domains/planningComparison/PlanningComparison'));
const SessionPreview = lazy(() => import('./domains/sessionPreview/SessionPreview'));
const CorrectionJourney = lazy(() => import('./domains/correctionJourney/CorrectionJourney'));
const ReportCorrectionPreview = lazy(() => import('./domains/reportCorrectionPreview/ReportCorrectionPreview'));
const OperationsBoard = lazy(() => import('./domains/operationsBoard/OperationsBoard'));
const MobileTasks = lazy(() => import('./domains/mobileTasks/MobileTasks'));
const MobileReceiving = lazy(() => import('./domains/mobileReceiving/MobileReceiving'));
const MobileInspection = lazy(() => import('./domains/mobileInspection/MobileInspection'));
const MobileApprovals = lazy(() => import('./domains/mobileApprovals/MobileApprovals'));
const QualityScopeWorkspace = lazy(() => import('./domains/qualityScope/QualityScopeWorkspace'));
const PurchaseJourney = lazy(() => import('./domains/purchaseJourney/PurchaseJourney'));
const SettlementJourney = lazy(() => import('./domains/settlementJourney/SettlementJourney'));
const EngineeringJourney = lazy(() => import('./domains/engineeringJourney/EngineeringJourney'));
const ShopFloor = lazy(() => import('./domains/shopFloor/ShopFloor'));
const ApprovalCenter = lazy(() => import('./domains/approvalCenter/ApprovalCenter'));
const ToolingJourney = lazy(() => import('./domains/toolingJourney/ToolingJourney'));
const MaintenanceJourney = lazy(() => import('./domains/maintenanceJourney/MaintenanceJourney'));
const PeopleJourney = lazy(() => import('./domains/peopleJourney/PeopleJourney'));
const DocumentJourney = lazy(() => import('./domains/documentJourney/DocumentJourney'));
const ComplaintJourney = lazy(() => import('./domains/complaintJourney/ComplaintJourney'));
const EnergyJourney = lazy(() => import('./domains/energyJourney/EnergyJourney'));
const QualityJourney = lazy(() => import('./domains/qualityJourney/QualityJourney'));
const CustomerServiceWorkspace = lazy(() => import('./domains/customerService/CustomerServiceWorkspace'));
const MasterImportsWorkspace = lazy(() => import('./domains/masterImports/MasterImportsWorkspace'));
const RuleDraftsWorkspace = lazy(() => import('./domains/ruleDrafts/RuleDraftsWorkspace'));
const QualityPolicyMaterialsWorkspace = lazy(() => import('./domains/qualityPolicyMaterials/QualityPolicyMaterialsWorkspace'));
const TerminalGovernanceWorkspace = lazy(() => import('./domains/terminalGovernance/TerminalGovernanceWorkspace'));
const ConfigurationGovernanceWorkspace = lazy(() => import('./domains/configurationGovernance/ConfigurationGovernanceWorkspace'));
const LocationMasterWorkspace = lazy(() => import('./domains/locationMaster/LocationMasterWorkspace'));
const OpeningStocktake = lazy(() => import('./domains/openingBalance/OpeningStocktake'));
const OpeningShipment = lazy(() => import('./domains/openingBalance/OpeningShipment'));
const OpeningReceivable = lazy(() => import('./domains/openingBalance/OpeningReceivable'));
const OpeningPayable = lazy(() => import('./domains/openingBalance/OpeningPayable'));
const WorkOrderSummary = lazy(() => import('./domains/workOrderSummary/WorkOrderSummary'));
const OperationLog = lazy(() => import('./domains/operationLog/OperationLog'));
const OrderCalendar = lazy(() => import('./domains/calendar/OrderCalendar'));
const ProductionCalendar = lazy(() => import('./domains/calendar/ProductionCalendar'));
const MaterialCalendar = lazy(() => import('./domains/calendar/MaterialCalendar'));
const OrderTransfer = lazy(() => import('./domains/orderTransfer/OrderTransfer'));
const StockLedger = lazy(() => import('./domains/stockLedger/StockLedger'));
const UnstartedDemand = lazy(() => import('./domains/unstartedDemand/UnstartedDemand'));
const TheoreticalStock = lazy(() => import('./domains/theoreticalStock/TheoreticalStock'));
const MaterialVariance = lazy(() => import('./domains/materialVariance/MaterialVariance'));
const SpotBalance = lazy(() => import('./domains/spotBalance/SpotBalance'));
const ProductFlowBalance = lazy(() => import('./domains/productFlowBalance/ProductFlowBalance'));
const MaterialStats = lazy(() => import('./domains/materialStats/MaterialStats'));
const YieldException = lazy(() => import('./domains/yieldException/YieldException'));
const JobSystem = lazy(() => import('./domains/jobSystem/JobSystem'));
const LaborQuota = lazy(() => import('./domains/laborQuota/LaborQuota'));
const SalesFeeSettlement = lazy(() => import('./domains/salesFeeSettlement/SalesFeeSettlement'));
const PayableImport = lazy(() => import('./domains/payableImport/PayableImport'));
const AluminiumPrice = lazy(() => import('./domains/aluminiumPrice/AluminiumPrice'));
const FuturesBook = lazy(() => import('./domains/futuresBook/FuturesBook'));
const HedgeClosing = lazy(() => import('./domains/hedgeClosing/HedgeClosing'));
const MaterialConsumption = lazy(() => import('./domains/materialConsumption/MaterialConsumption'));
const QuickStats = lazy(() => import('./domains/quickStats/QuickStats'));
const CustomerReconciliation = lazy(() => import('./domains/customerReconciliation/CustomerReconciliation'));
const AuxMaterial = lazy(() => import('./domains/auxMaterial/AuxMaterial'));
const CostMonthly = lazy(() => import('./domains/costMonthly/CostMonthly'));
const AccountAccessWorkspace = lazy(() => import('./domains/accountAccess/AccountAccessWorkspace'));
const PriceRiskPlanWorkspace = lazy(() => import('./domains/priceRiskPlan/PriceRiskPlanWorkspace'));
const ImprovementCasesWorkspace = lazy(() => import('./domains/improvementCases/ImprovementCasesWorkspace'));
const ManagementOverviewWorkspace = lazy(() => import('./domains/managementOverview/ManagementOverviewWorkspace'));
const SalesHandoffWorkspace = lazy(() => import('./domains/salesHandoff/SalesHandoffWorkspace'));
const CorrectionRecoveryWorkspace = lazy(() => import('./domains/correctionRecovery/CorrectionRecoveryWorkspace'));
const CustomerEngineeringWorkspace = lazy(() => import('./domains/customerEngineering/CustomerEngineeringWorkspace'));
const CustomerDemandWorkspace = lazy(() => import('./domains/customerDemand/CustomerDemandWorkspace'));
const ProductSpecificationWorkspace = lazy(() => import('./domains/productSpecification/ProductSpecificationWorkspace'));
const ControlledOutputWorkspace = lazy(() => import('./domains/controlledOutput/ControlledOutputWorkspace'));
const DocumentReviewWorkspace = lazy(() => import('./domains/documentReview/DocumentReviewWorkspace'));
const EngineeringBundleWorkspace = lazy(() => import('./domains/engineeringBundle/EngineeringBundleWorkspace'));
const ParameterProfilesWorkspace = lazy(() => import('./domains/parameterProfiles/ParameterProfilesWorkspace'));
const EngineeringChangeWorkspace = lazy(() => import('./domains/engineeringChange/EngineeringChangeWorkspace'));
const OrderLifecycleWorkspace = lazy(() => import('./domains/orderLifecycle/OrderLifecycleWorkspace'));
const ProductionSourcesWorkspace = lazy(() => import('./domains/productionSources/ProductionSourcesWorkspace'));
const ProductionPlanIntakeWorkspace = lazy(() => import('./domains/productionSources/ProductionPlanIntakeWorkspace'));
const DispatchCommitmentsWorkspace = lazy(() => import('./domains/dispatchCommitments/DispatchCommitmentsWorkspace'));
const RecoveryExecutionWorkspace = lazy(() => import('./shared/RecoveryExecutionWorkspace'));
const RecoveryPlanningWorkspace = lazy(() => import('./shared/RecoveryPlanningWorkspace'));
const ProductionRemainderWorkspace = lazy(() => import('./domains/productionRemainder/ProductionRemainderWorkspace'));
const SalesOrdersWorkspace = lazy(() => import('./domains/salesOrders/SalesOrdersWorkspace'));
const QuotationWorkspace = lazy(() => import('./domains/quotation/QuotationWorkspace'));
const CustomerCreditReviewWorkspace = lazy(() => import('./domains/customerCredit/CustomerCreditReviewWorkspace'));
import BackToTop from './shared/BackToTop.jsx';
const KnowledgeWikiWorkspace = lazy(() => import('./domains/knowledgeWiki/KnowledgeWikiWorkspace'));
const QualityCaseWorkspace = lazy(() => import('./domains/qualityCase/QualityCaseWorkspace'));
const QualityWorkspace = lazy(() => import('./domains/quality/QualityEntry'));
const ProcurementWorkspace = lazy(() => import('./domains/procurement/ProcurementWorkspace'));
const PeriodCloseWorkspace = lazy(() => import('./domains/periodClose/PeriodCloseWorkspace'));
const FinanceWorkspace = lazy(() => import('./domains/finance/FinanceWorkspace'));
const PurchaseOrderWorkspace = lazy(() => import('./domains/purchaseOrder/PurchaseOrderWorkspace'));
const InspectionWorkspace = lazy(() => import('./domains/inspection/InspectionRoot'));
const PaymentsWorkspace = lazy(() => import('./domains/payments/PaymentsWorkspace'));
const ReceivingWorkspace = lazy(() => import('./domains/receiving/ReceivingWorkspace'));
const InspectionStandardsWorkspace = lazy(() => import('./domains/inspectionStandards/InspectionStandardsRoot'));
const SalesSettlementWorkspace = lazy(() => import('./domains/salesSettlement/SalesSettlementWorkspace'));
const ExecutionWorkspace = lazy(() => import('./domains/execution/ExecutionEntry'));
const ActualObservationWorkspace = lazy(() => import('./domains/actualObservation/ActualObservationWorkspace'));
const ReportingWorkspace = lazy(() => import('./domains/reporting/ReportingWorkspace'));
const InventoryWorkspace = lazy(() => import('./domains/inventory/InventoryWorkspace'));
const ToolingWorkspace = lazy(() => import('./domains/tooling/ToolingWorkspace'));
const ToolingCustodyWorkspace = lazy(() => import('./domains/toolingCustody/ToolingCustodyWorkspace'));
const ToolingLifecycleWorkspace = lazy(() => import('./domains/toolingLifecycle/ToolingLifecycleWorkspace'));
const InvoicingWorkspace = lazy(() => import('./domains/invoicing/InvoicingWorkspace'));
const CostingWorkspace = lazy(() => import('./domains/costing/CostingWorkspace'));
const ExpensesWorkspace = lazy(() => import('./domains/expenses/ExpensesWorkspace'));
const StocktakeWorkspace = lazy(() => import('./domains/stocktake/StocktakeWorkspace'));
const ShippingWorkspace = lazy(() => import('./domains/shipping/ShippingWorkspace'));
const EquipmentCareWorkspace = lazy(() => import('./domains/equipmentCare/EquipmentCareWorkspace'));
const EquipmentMaintenanceWorkspace = lazy(() => import('./domains/equipmentMaintenance/EquipmentMaintenanceWorkspace'));
const EquipmentQualificationWorkspace = lazy(() => import('./domains/equipmentQualification/EquipmentQualificationWorkspace'));
const PayrollSettlementWorkspace = lazy(() => import('./domains/payrollSettlement/PayrollSettlementWorkspace'));
const MaterialConversionWorkspace = lazy(() => import('./domains/materialConversion/MaterialConversionWorkspace'));
const EnergyAllocationWorkspace = lazy(() => import('./domains/energyAllocation/EnergyAllocationWorkspace'));
const PayrollCalculationWorkspace = lazy(() => import('./domains/payrollCalculation/PayrollCalculationWorkspace'));
const SubcontractingWorkspace = lazy(() => import('./domains/subcontracting/SubcontractingWorkspace'));
const EnergyMeteringWorkspace = lazy(() => import('./domains/energyMetering/EnergyMeteringWorkspace'));
const PeopleQualificationsWorkspace = lazy(() => import('./domains/peopleQualifications/PeopleQualificationsWorkspace'));
const TransportDeliveryWorkspace = lazy(() => import('./domains/transportDelivery/TransportDeliveryWorkspace'));

const navigation = [
  { id:'workbench', name:'我的工作', short:'首页', group:'me', icon:House, description:'从本人待办、异常和跨岗交接开始。' },
  { id:'messages', name:'任务消息', short:'消息', group:'me', icon:Tray, description:'查看与当前任务相关的提醒；已通知不代表业务已完成。' },
  { id:'collaboration', name:'跨岗协同', short:'协同', group:'me', icon:ShareNetwork, description:'看清前岗已完成什么、本岗接什么、下一步交给谁。' },
  { id:'customer-demand', name:'客户与需求', short:'需求', group:'biz', icon:FileText, description:'编制需求、核独立批准、分批转入已有订单，客户身份与信用授权分开核。' },
  { id:'product-specification', name:'产品与工程', short:'工程', group:'biz', icon:Wrench, description:'编制固定图纸与定义版的技术草稿；基础身份发布与技术整包发布分开。' },
  { id:'planning', name:'计划与排程', short:'计划', group:'biz', icon:CalendarBlank, description:'核任务来源、冻结输入、比较仿真，再核对正式释放条件。' },
  { id:'procurement', name:'采购与供应', short:'采购', group:'biz', icon:FileText, description:'逐行核需求、审核指定报价修订，采购和实收分责办理。' },
  { id:'warehouse', name:'物料与仓储', short:'物料', group:'biz', icon:Cube, description:'核实物、来源、质量与分量，预约不代表已经领料。' },
  { id:'production', name:'生产执行', short:'生产', group:'biz', icon:ClipboardText, description:'登记真实现场执行和报工，分清实际占用与计划预约。' },
  { id:'quality', name:'质量与处置', short:'质量', group:'biz', icon:ShieldCheck, description:'保留原检验，处置批准与实际用途放行分两步。' },
  { id:'finance', name:'资金与核销', short:'资金', group:'biz', icon:Buildings, description:'核真实款与真实债务，分别看核销、用途、余额与原估值。' },
  { id:'tooling', name:'模具与工装', short:'模具', group:'resource', icon:GearSix, description:'模具定义、技术验收、实际保管、占用与维修寿命分别核；ready不等到位或可开机。' },
  { id:'equipment', name:'设备与资源', short:'设备', group:'resource', icon:Wrench, description:'设备定义、计划能力、实际投用与技术资格分开办理；发布能力不清占用、不发开机指令。' },
  { id:'people', name:'人事与资格', short:'人事', group:'resource', icon:Users, description:'员工档案、有效任职、合同与作业资格分开办理；行政归口不代真实雇主，资格不代开工许可。' },
  { id:'document-review', name:'文件与知识', short:'文件', group:'resource', icon:FileText, description:'上传检疫、正式修订、独立审阅、发布与当前读取分开；文件票据不授业务执行权。' },
  { id:'account-access', name:'账号与权限', short:'权限', group:'govern', icon:Users, description:'员工与账号分开，按准确角色、范围、有效窗与独立依据办理派任、有限委托及紧急访问。' },
  { id:'configuration', name:'配置与终端', short:'配置', group:'govern', icon:GearSix, description:'按规则、主资料、受控导入、终端与消息各自责任办理；草稿、批准、发布和实际执行分别留据。' },
  { id:'location-master', name:'库位主数据', short:'库位', group:'govern', icon:Buildings, description:'按仓库→库区→库位建档与维护；停用前须腾空，合并只改归属不改数量，不直接改库存。' },
  { id:'opening-stocktake', name:'期初建账', short:'期初', group:'govern', icon:Tray, description:'切换日一次性建账：库存、发货产量、应收、应付四类共用批次与签认，只进期初不改当期。' },
  { id:'work-order-summary', name:'作业令汇总', short:'作业令', group:'biz', icon:ClipboardText, description:'按批号看全厂作业令与工序进度；打印流转卡走受控输出，不改排程与交期。' },
  { id:'operation-log', name:'操作日志', short:'日志', group:'govern', icon:Clock, description:'谁在何时对什么做了什么、前后值、来自人工/AI/接口；只追写，不撤销不改历史。' },
  { id:'order-calendar', name:'订单日历', short:'日历', group:'biz', icon:CalendarBlank, description:'按日看交期与已排吨位，超产能标红；只读，改交期与排产去对应页面。' },
  { id:'order-transfer', name:'调拨订单', short:'调拨', group:'biz', icon:ArrowSquareOut, description:'订单改用库存或已发布替代规格交付；批准占库存、发货减库存，不改原订单数量。' },
  { id:'stock-ledger', name:'库存账表', short:'库存账', group:'biz', icon:Cube, description:'内部库存明细账、物料序时账、产品进出存三张账共用「期初+收−发=结存」，不平即标出。' },
  { id:'unstarted-demand', name:'未产订单余量', short:'未产', group:'biz', icon:Tray, description:'已接单未投产的型材支数与折棒量：棒量=型材吨÷成品率，供采购备棒使用。' },
  { id:'theoretical-stock', name:'理论订单库存', short:'理论库存', group:'biz', icon:Cube, description:'订单专用料应有库存=已入库−已发货，与实际占用比差异，定位挪用/未入库/发货错。' },
  { id:'material-variance', name:'材料差异明细', short:'材料差异', group:'biz', icon:ChartBar, description:'材料差异拆价格差异与用量差异，两段相加等于总差异，页面自校验。' },
  { id:'spot-balance', name:'现货平衡', short:'现货', group:'biz', icon:Cube, description:'当日铝棒供需：库存+在途+在外−未产需棒，再减安全库存得缺口。' },
  { id:'product-flow-balance', name:'产品流转平衡', short:'流转', group:'biz', icon:ChartBar, description:'期末在制=期初+投入−产出−废料；不平即标出，成品率=产出÷投入。' },
  { id:'material-stats', name:'材质统计', short:'材质', group:'biz', icon:ChartBar, description:'按合金看产量占比与加权成品率，找出占产能与拖成本的那一种。' },
  { id:'yield-exception', name:'异常成品率', short:'成品率', group:'biz', icon:CheckCircle, description:'实际 vs 标准按百分点判异常，损失吨=偏差×投入；不改标准不定责。' },
  { id:'job-system', name:'职务体系', short:'职务', group:'resource', icon:Users, description:'按职务定计件系数与试用系数；改系数出新版本，已封存工资期不重算。' },
  { id:'labor-quota', name:'员工定额', short:'定额', group:'resource', icon:Users, description:'班产标准：个人定额盖住职务定额、到期回落；最高定额是上限，超产不超上限。' },
  { id:'sales-fee-settlement', name:'业务费用结算', short:'业务费', group:'biz', icon:ChartBar, description:'新客户按发货额、老客户按回款额计基数，超账期利息冲减；只出应结不代发工资。' },
  { id:'payable-import', name:'导入应付明细', short:'应付导入', group:'biz', icon:FileText, description:'外部账单先校验再入库：行级错可改、整批错换文件、源缺先补档；按单号防重导。' },
  { id:'aluminium-price', name:'铝锭价格', short:'铝价', group:'biz', icon:ChartBar, description:'长江/上海按日维护区间价，均价取区间中点；改价出新版本，缺价显式报缺不按 0。' },
  { id:'futures-book', name:'期货交易台账', short:'期货', group:'biz', icon:ChartBar, description:'合约持仓与逐笔流水两视图；平仓须指原开仓腿，已实现与浮动分开算，审核后不可改。' },
  { id:'hedge-closing', name:'套保当日收盘', short:'收盘', group:'biz', icon:CheckCircle, description:'每日对齐现货敞口与期货持仓，出套保比例快照；缺结算价不能存，历史不可改。' },
  { id:'material-consumption', name:'物料消耗统计', short:'消耗', group:'summary', icon:ChartBar, description:'按部门或物料两口径看净耗与单耗；不同单位不合计，口径与成本页同版本。' },
  { id:'cost-monthly', name:'成本月度汇总', short:'月成本', group:'summary', icon:ChartBar, description:'把工单成本按月合计：每吨成本、六项占比、与消耗/流转三处对账；只读不发布。' },
  { id:'quick-stats', name:'统计小助手', short:'小助手', group:'summary', icon:ChartBar, description:'对当前条件临时合计与分组小计，可存为常用统计；不落报表、不写业务库。' },
  { id:'customer-reconciliation', name:'客户对账单核对', short:'对账', group:'biz', icon:CheckCircle, description:'客户对账单逐行比，差异标原因指单据；列映射按客户存指纹，确认后不可改只能新开。' },
  { id:'aux-material', name:'辅料领用与入库', short:'辅料', group:'biz', icon:Tray, description:'领用卡开工、入库卡账实；两类分开冻结，只冻领用时照样能收货。' },
  { id:'correction-recovery', name:'审计恢复与安全诊断', short:'恢复', group:'govern', icon:ShieldCheck, description:'按独立已批计划办理有限更正；临时占用须分别核会话结束、原命令终态和当前守卫。' },
  { id:'reports', name:'报表与经营', short:'报表', group:'summary', icon:ChartBar, description:'先看计算方式、截止时间和资料是否完整，再进入有权限的来源。' },
  { id:'customer-service', name:'企业服务与模型额度', short:'服务', group:'summary', icon:Info, description:'查看本企业服务、升级需求与模型额度；各项权限和费用分别核对。' },
];
// 菜单分五段：顺序按「一件活从接单走到收钱」排，与岗位目录的「岗位出场顺序」不是同一套口径。
// 采购在仓储之前、生产在备料之后、质量在产出之后、资金在质量之后，避免出现「先收货再采购」这种读起来反了的顺序。
const navGroups = [['me','我的'],['biz','业务办理'],['resource','资源与支撑'],['govern','治理'],['summary','汇总与商业']];
const groupTasks = {
  production:[['核实 EQ-2026-01 的真实现场状态','班组长','实际状态与未清占用分别核对'],['接好明日挤压任务','实际作业员工','正式排程后仍核当前开工条件']],
  warehouse:[['核对 MAT-102 的可用范围','仓管与质量','实物、质量用途与净预约分开'],['准备本次任务的物料接力','仓管','预留不是领料，受领不冒耗用']],
  reports:[['查看排程负荷的读取范围','计划员','候选 / 正式、独占 / 共享分别解释'],['追溯一项经营异常','经营岗位','有权限的范围、截止时间和完整性要先看清']],
  collaboration:[['将现场待核条件交给实际负责人','计划与现场','携原生产单、办理范围与未完事项'],['核对工程采用依据','计划与工程','固定版本与当前可用性分别核']],
  messages:[['现场条件仍待核实','现场负责人','提醒不改变业务结果'],['候选 A 尚未正式释放','生产计划','请完成必要条件核对']],
};
function useHash() {
  const read=()=>readTaskRoute(window.location.hash);
  const [route,setRoute]=useState(read);
  useEffect(()=>{ const f=()=>setRoute(read()); window.addEventListener('hashchange',f); return()=>window.removeEventListener('hashchange',f); },[]);
  return route;
}
function Hint({ text, children, className='' }) {
  // Preserve the host stylesheet's nav/grid/timeline wrapper layout.
  return <ContextHint text={text} className={`hint ${className}`} style={{display:undefined}} anchorToChild placement={className==='nav-hint'?'right':undefined}>{children}</ContextHint>;
}

function IconButton({ icon:Icon,label,onClick,...props }) { return <Hint text={label}><button type="button" className="icon-button" aria-label={label} onClick={onClick} {...props}><Icon size={20}/></button></Hint>; }
function Drawer({ panel,close,children }) {
  const node=useRef(null);
  useEffect(()=>{ if(!panel)return; const original=document.activeElement; const before=document.body.style.overflow; document.body.style.overflow='hidden'; const el=node.current; el?.querySelector('button')?.focus(); const key=e=>{if(e.key==='Escape')close(); if(e.key==='Tab'){const f=[...el.querySelectorAll('button,a,input,select,[tabindex="0"]')].filter(x=>!x.disabled); if(!f.length)return; if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus();}}}; document.addEventListener('keydown',key); return()=>{document.body.style.overflow=before;document.removeEventListener('keydown',key);original?.focus();}; },[panel,close]);
  if(!panel)return null;
  return <div className="dialog-layer"><button className="scrim" aria-label="关闭详情" onClick={close}/><aside ref={node} className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><header><div><span className="eyebrow">当前任务</span><h2 id="drawer-title">{panel.title}</h2></div><IconButton icon={X} label="关闭详情" onClick={close}/></header><div className="drawer-content">{children}</div></aside></div>;
}

// 岗位待办交接条：显式说明「本页有没有这张单」。
// 客户最容易看错单——待办单号原来只停在这条提示上，正文却是工作区自己的样例。
// 渲染后按正文是否出现单号判定，命中说明本页已定位，未命中就明说本工作区没有这张单的资料。
function RoleTaskHandoffBar({handoff,route}) {
  const document=handoff?.document;
  const [matched,setMatched]=useState(null);
  useEffect(()=>{
    if(!document){setMatched(null);return;}
    let alive=true;
    const timer=setTimeout(()=>{
      if(!alive)return;
      const mainEl=window.document.querySelector('main');
      if(!mainEl){setMatched(false);return;}
      let text=mainEl.innerText||'';
      mainEl.querySelectorAll('.task-context').forEach(node=>{text=text.replace(node.innerText||'','');});
      setMatched(text.includes(document));
    },700);
    return ()=>{alive=false;clearTimeout(timer);};
  },[document,route]);
  if(!handoff)return null;
  return <aside className={`task-context is-role-task${matched===false?' is-unmatched':''}`} aria-label={handoff.sourceLabel??'来自岗位待办'}>
    <div><small>{handoff.roleName} · {handoff.sourceLabel??'待办任务'}</small><strong>{handoff.title} · {document}</strong>
      {matched===null?<span>{handoff.status}。正在核对本页是否就是这张单。</span>
        :matched?<span>{handoff.status}。本页已定位 {document}，可直接核对正文。</span>
        :<span>{handoff.status}。本工作区按自己的案例数据展示，没有 {document} 这张单；下面看到的不是这张单，请勿混用，也不要据此判断这张单的办理情况。</span>}
    </div>
    <a className="button secondary" href={handoff.returnHref??'#workbench'}>{handoff.returnLabel??'返回我的工作'}</a>
  </aside>;
}

export function App() {
  const location=useHash();
  const route=location.route;
  // 登录态：首次打开（无记录）先到登录页；已登录直接进工作台，右上角可切换。
  const isLoginPage=route==='session-preview';
  const [login,setLogin]=useState(readLogin);
  useEffect(()=>{
    const sync=()=>setLogin(readLogin());
    window.addEventListener('hashchange',sync);
    return()=>window.removeEventListener('hashchange',sync);
  },[]);
  useEffect(()=>{
    // 只拦「直接打开站点」（无 hash）：首次进入走登录页；带具体 hash 的深链保持直达，便于演示与自检。
    if(!readLogin()&&!window.location.hash)window.location.replace('#session-preview');
  },[]);
  const roleTaskHandoff=useWorkspaceSnapshot('role-task-handoff');
  const setNavigationState=useWorkspaceNavigationState();
  const showRoleTaskHandoff=roleTaskHandoff?.href===`#${route}`;
  // 旅程页「进入…」：把这一页正在看的单号按待办同款通道带给落地页，
  // 落地页的交接条要么写「本页已定位 X」，要么诚实写「本工作区没有 X 的资料」——
  // 以前什么也不带，点进去静默换成工作区自己的示例单，客户会以为看的是同一张。
  // 记下这一下点在哪：同一页里既有「环节办理入口」，也有相关单据行的「打开」，
  // 带的单号必须是「点到的那一行」的，不能一律用卡点那张（否则从 SH-2026-036 那行跳过去，
  // 交接条却写 JY-2026-036，等于又造一个错）。
  const lastExitClick=useRef(null);
  useEffect(()=>{
    const onClick=event=>{lastExitClick.current=event.target;};
    document.addEventListener('click',onClick,true);
    return ()=>document.removeEventListener('click',onClick,true);
  },[]);
  const publishJourneyStep=(fromRoute,href)=>{
    const cfg=journeyStuck[fromRoute];
    if(!cfg||!href)return;
    const DOC=/[A-Z]{2,3}-\d{4}-\d{3}/;
    const el=lastExitClick.current;
    // 取号顺序：点到的那一行（tr/li）→ 它所在的环节详情（section）→ 本页配置里的示例单
    const row=el&&el.closest?el.closest('tr,li'):null;
    const sec=el&&el.closest?el.closest('section'):null;
    const local=(row?(String(row.innerText||'').match(DOC)||[])[0]:'')
      ||(el?(String(el.textContent||'').match(DOC)||[])[0]:'')
      ||(sec?(String(sec.innerText||'').match(DOC)||[])[0]:'');
    const doc=local||(String(cfg.scope||'').match(DOC)||[])[0];
    if(!doc)return;
    setNavigationState('role-task-handoff',{href:'#'+href,document:doc,title:cfg.chain,roleName:cfg.stuck.owner,status:'本页正在跟进这一段',sourceLabel:'旅程页环节',returnHref:'#'+fromRoute,returnLabel:'返回跟进页'});
  };
  useEffect(()=>{
    if(!showRoleTaskHandoff&&roleTaskHandoff)setNavigationState('role-task-handoff',null);
  },[route]);
  useEffect(()=>{window.scrollTo(0,0);},[route]);
  const [collapsed,setCollapsed]=useState(()=>{try{return localStorage.getItem('mes-visual-nav')!=='expanded';}catch{return true;}});
  useEffect(()=>{
    const nav=document.querySelector('.workspace-sections');if(!nav)return;
    const reveal=()=>{if(!window.matchMedia('(max-width:760px)').matches)return;const active=nav.querySelector('a[aria-current="page"]');if(!active)return;const n=nav.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.left<n.left)nav.scrollLeft+=a.left-n.left;else if(a.right>n.right)nav.scrollLeft+=a.right-n.right;};
    reveal();window.addEventListener('resize',reveal);return()=>window.removeEventListener('resize',reveal);
  },[route,collapsed]);
  const [scenario,setScenario]=useWorkspaceState('legacy-planning-preview-scenario','feasible');
  const [previewCases,setPreviewCases]=useWorkspaceState('legacy-planning-preview-cases',{});
  const preview=previewCases[scenario]??{done:{},released:false,recoveryResult:false};
  const {done,released,recoveryResult}=preview;
  const updatePreview=(key,value)=>setPreviewCases(all=>{const prior=all[scenario]??{done:{},released:false,recoveryResult:false};return {...all,[scenario]:{...prior,[key]:typeof value==='function'?value(prior[key]):value}};});
  const setDone=value=>updatePreview('done',value),setReleased=value=>updatePreview('released',value),setRecoveryResult=value=>updatePreview('recoveryResult',value);
  const [panel,setPanel]=useState(null);
  const [routeOpen,setRouteOpen]=useState(false);
  const [salesReturn,setSalesReturn]=useState(null);
  useEffect(()=>{if(route!=='sales-task-route'&&route!==salesReturn)setSalesReturn(null);},[route]);
  const SalesTaskRoutePage=()=> <SalesTaskRoute onOpen={setSalesReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [purchaseReturn,setPurchaseReturn]=useState(null);
  useEffect(()=>{if(route!=='purchase-task-route'&&route!==purchaseReturn)setPurchaseReturn(null);},[route]);
  const PurchaseTaskRoutePage=()=> <PurchaseTaskRoute onOpen={setPurchaseReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [financeReturn,setFinanceReturn]=useState(null);
  useEffect(()=>{if(route!=='finance-task-route'&&route!==financeReturn)setFinanceReturn(null);},[route]);
  const FinanceTaskRoutePage=()=> <FinanceTaskRoute onOpen={setFinanceReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [qualityReturn,setQualityReturn]=useState(null);
  useEffect(()=>{if(route!=='quality-task-route'&&route!==qualityReturn)setQualityReturn(null);},[route]);
  const QualityTaskRoutePage=()=> <QualityTaskRoute onOpen={setQualityReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [warehouseReturn,setWarehouseReturn]=useState(null);
  useEffect(()=>{if(route!=='warehouse-task-route'&&route!==warehouseReturn)setWarehouseReturn(null);},[route]);
  const WarehouseTaskRoutePage=()=> <WarehouseTaskRoute onOpen={setWarehouseReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [engineeringReturn,setEngineeringReturn]=useState(null);
  useEffect(()=>{if(route!=='engineering-task-route'&&route!==engineeringReturn)setEngineeringReturn(null);},[route]);
  const EngineeringTaskRoutePage=()=> <EngineeringTaskRoute onOpen={setEngineeringReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [peopleReturn,setPeopleReturn]=useState(null);
  useEffect(()=>{if(route!=='people-task-route'&&route!==peopleReturn)setPeopleReturn(null);},[route]);
  const PeopleTaskRoutePage=()=> <PeopleTaskRoute onOpen={setPeopleReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [documentReturn,setDocumentReturn]=useState(null);
  useEffect(()=>{if(route!=='document-task-route'&&route!==documentReturn)setDocumentReturn(null);},[route]);
  const DocumentTaskRoutePage=()=> <DocumentTaskRoute onOpen={setDocumentReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [equipmentReturn,setEquipmentReturn]=useState(null);
  useEffect(()=>{if(route!=='equipment-task-route'&&route!==equipmentReturn)setEquipmentReturn(null);},[route]);
  const EquipmentTaskRoutePage=()=> <EquipmentTaskRoute onOpen={setEquipmentReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [managementReturn,setManagementReturn]=useState(null);
  useEffect(()=>{if(route!=='management-task-route'&&route!==managementReturn)setManagementReturn(null);},[route]);
  const ManagementTaskRoutePage=()=> <ManagementTaskRoute onOpen={setManagementReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [toolingReturn,setToolingReturn]=useState(null);
  useEffect(()=>{if(route!=='tooling-task-route'&&route!==toolingReturn)setToolingReturn(null);},[route]);
  const ToolingTaskRoutePage=()=> <ToolingTaskRoute onOpen={setToolingReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [adminReturn,setAdminReturn]=useState(null);
  useEffect(()=>{if(route!=='admin-task-route'&&route!==adminReturn)setAdminReturn(null);},[route]);
  const AdminTaskRoutePage=()=> <AdminTaskRoute onOpen={setAdminReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [productionReturn,setProductionReturn]=useState(null);
  useEffect(()=>{if(route!=='production-task-route'&&route!==productionReturn)setProductionReturn(null);},[route]);
  const ProductionTaskRoutePage=()=> <ProductionTaskRoute onOpen={setProductionReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [correctionJourneyReturn,setCorrectionJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='correction-journey'&&route!==correctionJourneyReturn)setCorrectionJourneyReturn(null);},[route]);
  const CorrectionJourneyPage=()=> <CorrectionJourney onOpen={href=>{publishJourneyStep('correction-journey',href);setCorrectionJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [planningComparisonReturn,setPlanningComparisonReturn]=useState(null);
  useEffect(()=>{if(route!=='planning-comparison'&&route!==planningComparisonReturn)setPlanningComparisonReturn(null);},[route]);
  const PlanningComparisonPage=()=> <PlanningComparison onOpen={setPlanningComparisonReturn}/>;
  const [planningJourneyReturn,setPlanningJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='planning-journey'&&route!==planningJourneyReturn)setPlanningJourneyReturn(null);},[route]);
  const PlanningJourneyPage=()=> <PlanningJourney onOpen={href=>{publishJourneyStep('planning-journey',href);setPlanningJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [transportPreviewReturn,setTransportPreviewReturn]=useState(null);
  useEffect(()=>{if(route!=='transport-preview'&&route!==transportPreviewReturn)setTransportPreviewReturn(null);},[route]);
  const TransportPreviewPage=()=> <TransportPreview onOpen={setTransportPreviewReturn} onBack={()=>{window.location.hash='#warehouse-journey';}}/>;
  const [energyAllocationPreviewReturn,setEnergyAllocationPreviewReturn]=useState(null);
  useEffect(()=>{if(route!=='energy-allocation-preview'&&route!==energyAllocationPreviewReturn)setEnergyAllocationPreviewReturn(null);},[route]);
  const EnergyAllocationPreviewPage=()=> <EnergyAllocationPreview onOpen={setEnergyAllocationPreviewReturn} onBack={()=>{window.location.hash='#energy-journey';}}/>;
  const [warehouseJourneyReturn,setWarehouseJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='warehouse-journey'&&route!==warehouseJourneyReturn)setWarehouseJourneyReturn(null);},[route]);
  const WarehouseJourneyPage=()=> <WarehouseJourney onOpen={href=>{publishJourneyStep('warehouse-journey',href);setWarehouseJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [improvementJourneyReturn,setImprovementJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='improvement-journey'&&route!==improvementJourneyReturn)setImprovementJourneyReturn(null);},[route]);
  const ImprovementJourneyPage=()=> <ImprovementJourney onOpen={href=>{publishJourneyStep('improvement-journey',href);setImprovementJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [subcontractJourneyReturn,setSubcontractJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='subcontract-journey'&&route!==subcontractJourneyReturn)setSubcontractJourneyReturn(null);},[route]);
  const SubcontractJourneyPage=()=> <SubcontractJourney onOpen={href=>{publishJourneyStep('subcontract-journey',href);setSubcontractJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [productionJourneyReturn,setProductionJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='production-journey'&&route!==productionJourneyReturn)setProductionJourneyReturn(null);},[route]);
  const ProductionJourneyPage=()=> <ProductionJourney onOpen={href=>{publishJourneyStep('production-journey',href);setProductionJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [salesRiskReturn,setSalesRiskReturn]=useState(null);
  useEffect(()=>{if(route!=='sales-risk-overview'&&route!==salesRiskReturn)setSalesRiskReturn(null);},[route]);
  const SalesRiskOverviewPage=()=> <SalesRiskOverview onOpen={setSalesRiskReturn} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [qualityPreviewReturn,setQualityPreviewReturn]=useState(null); useEffect(()=>{if(route!=='quality-disposition-preview'&&route!==qualityPreviewReturn)setQualityPreviewReturn(null);},[route]); const QualityPreviewPage=()=> <QualityDispositionPreview onOpen={setQualityPreviewReturn}/>; const [expensePreviewReturn,setExpensePreviewReturn]=useState(null); useEffect(()=>{if(route!=='expense-preview'&&route!==expensePreviewReturn)setExpensePreviewReturn(null);},[route]); const ExpensePreviewPage=()=> <ExpensePreview onOpen={setExpensePreviewReturn}/>; const [orderChangePreviewReturn,setOrderChangePreviewReturn]=useState(null);
  useEffect(()=>{if(route!=='order-change-preview'&&route!==orderChangePreviewReturn)setOrderChangePreviewReturn(null);},[route]);
  const OrderChangePreviewPage=()=> <OrderChangePreview onOpen={setOrderChangePreviewReturn}/>;
  const [orderOutcomeReturn,setOrderOutcomeReturn]=useState(null);
  useEffect(()=>{if(route!=='order-outcome'&&route!==orderOutcomeReturn)setOrderOutcomeReturn(null);},[route]);
  const OrderOutcomePage=()=> <OrderOutcome onOpen={setOrderOutcomeReturn} onBack={()=>{window.location.hash='#order-journey';}}/>;
  const [orderPreparationReturn,setOrderPreparationReturn]=useState(null);
  useEffect(()=>{if(route!=='order-preparation'&&route!==orderPreparationReturn)setOrderPreparationReturn(null);},[route]);
  const OrderPreparationPage=()=> <OrderPreparation onOpen={setOrderPreparationReturn}/>;
  const [orderJourneyReturn,setOrderJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='order-journey'&&route!==orderJourneyReturn)setOrderJourneyReturn(null);},[route]);
  const OrderJourneyPage=()=> <OrderJourney onOpen={href=>{publishJourneyStep('order-journey',href);setOrderJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [mobileReturn,setMobileReturn]=useState(null);
  useEffect(()=>{if(route!=='mobile-tasks'&&route!==mobileReturn)setMobileReturn(null);},[route]);
  const MobileTasksPage=()=> <MobileTasks onOpen={setMobileReturn}/>;
  const [mobileReceivingReturn,setMobileReceivingReturn]=useState(null);
  useEffect(()=>{if(route!=='mobile-receiving'&&route!==mobileReceivingReturn)setMobileReceivingReturn(null);},[route]);
  const MobileReceivingPage=()=> <MobileReceiving onOpen={setMobileReceivingReturn}/>;
  const [mobileInspectionReturn,setMobileInspectionReturn]=useState(null);
  useEffect(()=>{if(route!=='mobile-inspection'&&route!==mobileInspectionReturn)setMobileInspectionReturn(null);},[route]);
  const MobileInspectionPage=()=> <MobileInspection onOpen={setMobileInspectionReturn}/>;
  const [mobileApprovalReturn,setMobileApprovalReturn]=useState(null);
  useEffect(()=>{if(route!=='mobile-approvals'&&route!==mobileApprovalReturn)setMobileApprovalReturn(null);},[route]);
  const MobileApprovalsPage=()=> <MobileApprovals onOpen={setMobileApprovalReturn}/>;
  const [purchaseJourneyReturn,setPurchaseJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='purchase-journey'&&route!==purchaseJourneyReturn)setPurchaseJourneyReturn(null);},[route]);
  const PurchaseJourneyPage=()=> <PurchaseJourney onOpen={href=>{publishJourneyStep('purchase-journey',href);setPurchaseJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [qualityJourneyReturn,setQualityJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='quality-journey'&&route!==qualityJourneyReturn)setQualityJourneyReturn(null);},[route]);
  const QualityJourneyPage=()=> <QualityJourney onOpen={href=>{publishJourneyStep('quality-journey',href);setQualityJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [settlementJourneyReturn,setSettlementJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='settlement-journey'&&route!==settlementJourneyReturn)setSettlementJourneyReturn(null);},[route]);
  const SettlementJourneyPage=()=> <SettlementJourney onOpen={href=>{publishJourneyStep('settlement-journey',href);setSettlementJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [engineeringJourneyReturn,setEngineeringJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='engineering-journey'&&route!==engineeringJourneyReturn)setEngineeringJourneyReturn(null);},[route]);
  const EngineeringJourneyPage=()=> <EngineeringJourney onOpen={href=>{publishJourneyStep('engineering-journey',href);setEngineeringJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [shopFloorReturn,setShopFloorReturn]=useState(null);
  useEffect(()=>{if(route!=='shop-floor'&&route!==shopFloorReturn)setShopFloorReturn(null);},[route]);
  const ShopFloorPage=()=> <ShopFloor onOpen={setShopFloorReturn}/>;
  const [approvalReturn,setApprovalReturn]=useState(null);
  useEffect(()=>{if(route!=='approval-center'&&route!==approvalReturn)setApprovalReturn(null);},[route]);
  const ApprovalCenterPage=()=> <ApprovalCenter onOpen={setApprovalReturn}/>;
  const [toolingJourneyReturn,setToolingJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='tooling-journey'&&route!==toolingJourneyReturn)setToolingJourneyReturn(null);},[route]);
  const ToolingJourneyPage=()=> <ToolingJourney onOpen={href=>{publishJourneyStep('tooling-journey',href);setToolingJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [maintenanceJourneyReturn,setMaintenanceJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='maintenance-journey'&&route!==maintenanceJourneyReturn)setMaintenanceJourneyReturn(null);},[route]);
  const MaintenanceJourneyPage=()=> <MaintenanceJourney onOpen={href=>{publishJourneyStep('maintenance-journey',href);setMaintenanceJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [energyJourneyReturn,setEnergyJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='energy-journey'&&route!==energyJourneyReturn)setEnergyJourneyReturn(null);},[route]);
  const EnergyJourneyPage=()=> <EnergyJourney onOpen={href=>{publishJourneyStep('energy-journey',href);setEnergyJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [peopleJourneyReturn,setPeopleJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='people-journey'&&route!==peopleJourneyReturn)setPeopleJourneyReturn(null);},[route]);
  const PeopleJourneyPage=()=> <PeopleJourney onOpen={href=>{publishJourneyStep('people-journey',href);setPeopleJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [documentJourneyReturn,setDocumentJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='document-journey'&&route!==documentJourneyReturn)setDocumentJourneyReturn(null);},[route]);
  const DocumentJourneyPage=()=> <DocumentJourney onOpen={href=>{publishJourneyStep('document-journey',href);setDocumentJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const [complaintJourneyReturn,setComplaintJourneyReturn]=useState(null);
  useEffect(()=>{if(route!=='complaint-journey'&&route!==complaintJourneyReturn)setComplaintJourneyReturn(null);},[route]);
  const ComplaintJourneyPage=()=> <ComplaintJourney onOpen={href=>{publishJourneyStep('complaint-journey',href);setComplaintJourneyReturn(href);}} onBack={()=>{window.location.hash='#workbench';}}/>;
  const EquipmentFaultJourneyPage=()=> <EquipmentFaultJourney onOpen={href=>publishJourneyStep('equipment-fault-journey',href)}/>;
  const QualityExceptionJourneyPage=()=> <QualityExceptionJourney onOpen={href=>publishJourneyStep('quality-exception-journey',href)}/>;
  const [search,setSearch]=useState('');
  const [toast,setToast]=useState('');
  const [recovering,setRecovering]=useState(false);
  const close=React.useCallback(()=>setPanel(null),[]);
  const current=scenarios.find(x=>x.id===scenario);
  const currentIndex=released||scenario==='unknown'?3:scenario==='incomplete'?1:2;
  const complete=checks.every(x=>done[x.id]);
  useEffect(()=>{try{localStorage.setItem('mes-visual-nav',collapsed?'collapsed':'expanded');}catch{}},[collapsed]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(t);},[toast]);
  const open=(kind,title,data)=>setPanel({kind,title,data});
  const changeScenario=value=>{setScenario(value);setPanel(null);};
  const designReview=new URLSearchParams(window.location.search).get('designReview')==='1';
  const isPlanning=route==='planning-legacy-preview'&&designReview&&!location.taskUnavailable;
  const parentRoute=['rule-comparison','admin-task-route','configuration','master-imports','location-master','rule-drafts','quality-policy-materials','terminal-governance','configuration-governance'].includes(route)?'configuration':['fund-plan-preview','improvement-journey','operations-board','management-task-route','management-overview','improvement-cases','price-risk-plan'].includes(route)?'reports':['planning-comparison','planning-journey','planning-legacy-preview','production-sources','production-plan-intake','dispatch-commitments','production-remainder','recovery-scheduling'].includes(route)?'planning':['report-preview','document-journey','document-task-route','knowledge-wiki','controlled-output'].includes(route)?'document-review':['sales-risk-overview','customer-credit-review','order-change-preview','order-outcome','order-preparation','order-journey','sales-task-route','quotation','sales-orders','customer-engineering','order-lifecycle','sales-handoff'].includes(route)?'customer-demand':['cutting-preview','engineering-change-preview','engineering-journey','engineering-task-route','engineering-change','engineering-bundle','engineering-parameters'].includes(route)?'product-specification':['payslip-preview','people-journey','people-task-route','payroll-calculation','payroll-settlement'].includes(route)?'people':['energy-allocation-preview','energy-journey','maintenance-journey','equipment-task-route','device-sync','equipment-maintenance','equipment-qualification','energy-metering','energy-allocation'].includes(route)?'equipment':['report-correction-preview','correction-journey','shop-floor','production-journey','production-task-route','reporting','actual-observation','recovery-execution'].includes(route)?'production':['tooling-journey','tooling-task-route','tooling-custody','tooling-lifecycle'].includes(route)?'tooling':['transport-preview','warehouse-journey','warehouse-task-route','inventory','stocktake','shipping','transport-delivery'].includes(route)?'warehouse':['supplier-comparison','subcontract-journey','purchase-journey','purchase-task-route','purchase-order','subcontracting','material-conversion'].includes(route)?'procurement':['quality-disposition-preview','complaint-journey','quality-journey','quality-scope','quality-task-route','inspection','inspection-standards','quality-case'].includes(route)?'quality':['cost-comparison','receivable-preview','expense-preview','settlement-journey','finance-task-route','payments','sales-settlement','invoicing','costing','expenses','period-close'].includes(route)?'finance':route;
  // 业务链路导航的步骤条由本域页签原数据生成：链接、标题、顺序完全一致时，页签条不再重复渲染。
  // 设计评审模式保留原页签条，以便继续访问历史固定布局预览等设计环境入口。
  const chainTabsCovered=!designReview&&Object.prototype.hasOwnProperty.call(domainPaths,parentRoute||route);
  // 独立办理页不属于任何一级域时，左侧菜单与面包屑统一落到「我的工作」，不留无选中状态。
  const activeDomainId=navigation.some(x=>x.id===parentRoute)?parentRoute:'workbench';
  const currentNav=route==='approval-center'?{id:'approval-center',name:'待我审阅',description:'查看采购单、报价单和质量资料。'}:route==='mobile-approvals'?{id:'mobile-approvals',name:'待我审阅',description:'查看审阅单据与资料。'}:route==='mobile-inspection'?{id:'mobile-inspection',name:'检验任务',description:'查看检验批次和标准。'}:route==='mobile-receiving'?{id:'mobile-receiving',name:'到货收货',description:'查看收货单与到货资料。'}:route==='mobile-tasks'?{id:'mobile-tasks',name:'交接任务',description:'查看交接单据与工作事项。'}:route==='task-search'?{id:'task-search',name:'查找工作区',description:'按业务名称查找工作区。'}:route==='task-route'?{id:'task-route?task=recovery-five',name:'任务全程',description:'沿原生产单和实际结果继续办理。'}:navigation.find(x=>x.id===parentRoute) || navigation[0];
  const DomainView=location.taskUnavailable?TaskUnavailable:route==='factory-selector-review'?FactorySelectorReview:route==='task-filter-recovery-workspace'?TaskFilterRecoveryWorkspace:route==='design-attachments'?DesignAttachments:route==='design-versions'?DesignVersions:route==='demand-conversion-demo'?DemandConversionDemo:route==='quote-review-demo'?QuoteReviewDemo:route==='quote-adoption-demo'?QuoteAdoptionDemo:route==='order-change-scope-demo'?OrderChangeScopeDemo:route==='sales-review-overview'?SalesReviewOverview:route==='customer-demand-draft-demo'?CustomerDemandDraftDemo:route==='order-delivery-change-draft-demo'?OrderDeliveryChangeDraftDemo:route==='sales-demand-demo'?SalesDemandDemo:route==='customer-confirm-demo'?CustomerConfirmDemo:route==='multi-window-draft-demo'?MultiWindowDraftDemo:route==='print-fallback-demo'?PrintFallbackDemo:route==='scan-fallback-demo'?ScanFallbackDemo:route==='offline-queue-demo'?OfflineQueueDemo:route==='endpoint-overview'?EndpointOverview:route==='shared-terminal-demo'?SharedTerminalDemo:route==='session-expiry-demo'?SessionExpiryDemo:route==='mobile-approval-view-demo'?MobileApprovalViewDemo:route==='terminal-version-demo'?TerminalVersionDemo:route==='warehouse-selector-review'?WarehouseSelectorReview:route==='resource-selector-review'?ResourceSelectorReview:route==='customer-selector-review'?CustomerSelectorReview:route==='supplier-selector-review'?SupplierSelectorReview:route==='material-selector-review'?MaterialSelectorReview:route==='quantity-unit-review'?QuantityUnitReview:route==='design-overview'?DesignOverview:route==='design-states'?DesignStates:route==='design-forms'?DesignForms:route==='session-preview'?SessionPreview:route==='role-todo-browse-demo'?RoleTodoBrowseDemo:route==='incoming-handoff-route-demo'?IncomingHandoffRouteDemo:route==='task-preparation-demo'?TaskPreparationDemo:route==='task-handoff-timeline-demo'?TaskHandoffTimelineDemo:route==='collaboration-conversation-workspace'?CollaborationConversationWorkspace:route==='collaboration'?CollaborationWorkspace:route==='messages'?MessageWorkspace:route==='task-search'?TaskSearch:route==='purchase-task-route'?PurchaseTaskRoutePage:route==='bank-account-demo'?BankAccountDemo:route==='payment-allocation-demo'?PaymentAllocationDemo:route==='cash-handoff-demo'?CashHandoffDemo:route==='bill-tracking-demo'?BillTrackingDemo:route==='finance-task-route'?FinanceTaskRoutePage:route==='quality-task-route'?QualityTaskRoutePage:route==='device-sync'?DeviceSyncWorkspace:route==='warehouse-task-route'?WarehouseTaskRoutePage:route==='engineering-task-route'?EngineeringTaskRoutePage:route==='people-task-route'?PeopleTaskRoutePage:route==='document-task-route'?DocumentTaskRoutePage:route==='equipment-task-route'?EquipmentTaskRoutePage:route==='management-task-route'?ManagementTaskRoutePage:route==='tooling-task-route'?ToolingTaskRoutePage:route==='delegation-review-demo'?DelegationReviewDemo:route==='import-preview-demo'?ImportPreviewDemo:route==='admin-task-route'?AdminTaskRoutePage:route==='production-task-route'?ProductionTaskRoutePage:route==='shop-material-use-demo'?ShopMaterialUseDemo:route==='labor-entry-demo'?LaborEntryDemo:route==='shop-observation-demo'?ShopObservationDemo:route==='report-amend-demo'?ReportAmendDemo:route==='shift-handoff-demo'?ShiftHandoffDemo:route==='shop-start-check-demo'?ShopStartCheckDemo:route==='mobile-inspection-draft-demo'?MobileInspectionDraftDemo:route==='shop-material-pick-draft-demo'?ShopMaterialPickDraftDemo:route==='shift-task-progress-demo'?ShiftTaskProgressDemo:route==='work-report-demo'?WorkReportDemo:route==='production-journey'?ProductionJourneyPage:route==='subcontract-cost-handoff-demo'?SubcontractCostHandoffDemo:route==='subcontract-rework-demo'?SubcontractReworkDemo:route==='production-allocation-demo'?ProductionAllocationDemo:route==='spec-entry-demo'?SpecEntryDemo:route==='quote-entry-demo'?QuoteEntryDemo:route==='order-batch-planning-demo'?OrderBatchPlanningDemo:route==='review-quality-walkthrough'?ReviewQualityWalkthrough:route==='order-second-delivery'?OrderSecondDelivery:route==='mobile-notice-todo'?MobileNoticeTodo:route==='terminal-capability-fallback'?TerminalCapabilityFallback:route==='purchase-table-interaction-demo'?PurchaseTableInteractionDemo:route==='purchase-step-form-demo'?PurchaseStepFormDemo:route==='purchase-bulk-entry'?PurchaseBulkEntry:route==='product-version-comparison'?ProductVersionComparison:route==='order-change-handoff'?OrderChangeHandoff:route==='equipment-fault-journey'?EquipmentFaultJourneyPage:route==='purchase-delay-handoff'?PurchaseDelayHandoff:route==='quality-exception-journey'?QualityExceptionJourneyPage:route==='review-business-browse'?ReviewBusinessBrowse:route==='interface-states-demo'?InterfaceStatesDemo:route==='review-tooling-walkthrough'?ReviewToolingWalkthrough:route==='review-finance-walkthrough'?ReviewFinanceWalkthrough:route==='review-equipment-walkthrough'?ReviewEquipmentWalkthrough:route==='energy-review-walkthrough'?EnergyReviewWalkthrough:route==='review-purchase-subcontract'?ReviewPurchaseSubcontract:route==='people-review-walkthrough'?PeopleReviewWalkthrough:route==='knowledge-task-demo'?KnowledgeTaskDemo:route==='order-assist-compare'?OrderAssistCompare:route==='report-capability-demo'?ReportCapabilityDemo:route==='mobile-task-handoff-draft-demo'?MobileTaskHandoffDraftDemo:route==='terminal-sync-records-demo'?TerminalSyncRecordsDemo:route==='cross-device-handoff-demo'?CrossDeviceHandoffDemo:route==='shared-draft-handoff-demo'?SharedDraftHandoffDemo:route==='sync-review-demo'?SyncReviewDemo:route==='delivery-risk-draft-demo'?DeliveryRiskDraftDemo:route==='improvement-verification-draft-demo'?ImprovementVerificationDraftDemo:route==='management-delivery-risk-demo'?ManagementDeliveryRiskDemo:route==='mobile-improvement-progress-demo'?MobileImprovementProgressDemo:route==='aluminium-exposure-demo'?AluminiumExposureDemo:route==='purchase-rule-simulation-demo'?PurchaseRuleSimulationDemo:route==='report-columns-draft-demo'?ReportColumnsDraftDemo:route==='rule-review-demo'?RuleReviewDemo:route==='mobile-document-comment-demo'?MobileDocumentCommentDemo:route==='report-output-review-demo'?ReportOutputReviewDemo:route==='equipment-availability-demo'?EquipmentAvailabilityDemo:route==='mobile-repair-draft-demo'?MobileRepairDraftDemo:route==='meter-reading-demo'?MeterReadingDemo:route==='employee-qualification-demo'?EmployeeQualificationDemo:route==='mobile-payroll-question-demo'?MobilePayrollQuestionDemo:route==='payroll-review-demo'?PayrollReviewDemo:route==='period-reopen-demo'?PeriodReopenDemo:route==='cost-completeness-demo'?CostCompletenessDemo:route==='foreign-currency-match-demo'?ForeignCurrencyMatchDemo:route==='mobile-cash-handoff-demo'?MobileCashHandoffDemo:route==='cash-forecast-review-demo'?CashForecastReviewDemo:route==='invoice-history-demo'?InvoiceHistoryDemo:route==='mobile-expense-draft-demo'?MobileExpenseDraftDemo:route==='settlement-sources-demo'?SettlementSourcesDemo:route==='mold-usage-demo'?MoldUsageDemo:route==='mobile-mold-handoff-demo'?MobileMoldHandoffDemo:route==='mold-retirement-demo'?MoldRetirementDemo:route==='mobile-pick-demo'?MobilePickDemo:route==='transport-handoff-demo'?TransportHandoffDemo:route==='freight-handoff-demo'?FreightHandoffDemo:route==='warehouse-mobile-receiving-demo'?WarehouseMobileReceivingDemo:route==='inventory-reservation-demo'?InventoryReservationDemo:route==='stocktake-variance-demo'?StocktakeVarianceDemo:route==='subcontract-quality-demo'?SubcontractQualityDemo:route==='subcontract-agreement-demo'?SubcontractAgreementDemo:route==='subcontract-difference-demo'?SubcontractDifferenceDemo:route==='subcontract-direct-demo'?SubcontractDirectDemo:route==='subcontract-materials-demo'?SubcontractMaterialsDemo:route==='subcontract-return-demo'?SubcontractReturnDemo:route==='aluminium-exchange-demo'?AluminiumExchangeDemo:route==='subcontract-journey'?SubcontractJourneyPage:route==='exposure-review-demo'?ExposureReviewDemo:route==='fund-plan-compare-demo'?FundPlanCompareDemo:route==='management-metrics-demo'?ManagementMetricsDemo:route==='improvement-verify-demo'?ImprovementVerifyDemo:route==='improvement-journey'?ImprovementJourneyPage:route==='shipping-pick-demo'?ShippingPickDemo:route==='delivery-return-demo'?DeliveryReturnDemo:route==='warehouse-receiving-demo'?WarehouseReceivingDemo:route==='blind-stocktake-demo'?BlindStocktakeDemo:route==='warehouse-journey'?WarehouseJourneyPage:route==='transport-preview'?TransportPreviewPage:route==='resource-load-demo'?ResourceLoadDemo:route==='schedule-review-demo'?ScheduleReviewDemo:route==='scheduling-conflict-demo'?SchedulingConflictDemo:route==='production-remainder-demo'?ProductionRemainderDemo:route==='production-shortage-review-demo'?ProductionShortageReviewDemo:route==='schedule-candidate-compare-demo'?ScheduleCandidateCompareDemo:route==='planning-readiness-demo'?PlanningReadinessDemo:route==='dispatch-read-demo'?DispatchReadDemo:route==='planning-journey'?PlanningJourneyPage:route==='planning-comparison'?PlanningComparisonPage:route==='correction-journey'?CorrectionJourneyPage:route==='report-correction-preview'?ReportCorrectionPreview:route==='order-handoff-demo'?OrderHandoffDemo:route==='order-batch-review-demo'?OrderBatchReviewDemo:route==='order-receipt-followup-demo'?OrderReceiptFollowupDemo:route==='order-settlement-demo'?OrderSettlementDemo:route==='review-portal'?ReviewPortal:route==='review-production-index'?ReviewProductionIndex:route==='review-support-index'?ReviewSupportIndex:route==='review-role-browse'?ReviewRoleBrowse:route==='review-stage-browse'?ReviewStageBrowse:route==='review-walkthrough'?ReviewWalkthrough:route==='review-order-walkthrough'?ReviewOrderWalkthrough:route==='review-factory-walkthrough'?ReviewFactoryWalkthrough:route==='order-assist-demo'?OrderAssistDemo:route==='output-history-demo'?OutputHistoryDemo:route==='order-journey'?OrderJourneyPage:route==='order-preparation'?OrderPreparationPage:route==='order-change-preview'?OrderChangePreviewPage:route==='engineering-change-preview'?EngineeringChangePreview:route==='cutting-preview'?CuttingPreview:route==='quality-disposition-preview'?QualityPreviewPage:route==='supplier-comparison'?SupplierComparison:route==='expense-preview'?ExpensePreviewPage:route==='receivable-preview'?ReceivablePreview:route==='cost-allocation-demo'?CostAllocationDemo:route==='cost-history-demo'?CostHistoryDemo:route==='cost-sources-demo'?CostSourcesDemo:route==='period-review-demo'?PeriodReviewDemo:route==='cost-comparison'?CostComparison:route==='energy-allocation-preview'?EnergyAllocationPreviewPage:route==='payslip-preview'?PayslipPreview:route==='report-preview'?ReportPreview:route==='rule-usage-demo'?RuleUsageDemo:route==='knowledge-scope-demo'?KnowledgeScopeDemo:route==='rule-comparison'?RuleComparison:route==='fund-plan-preview'?FundPlanPreview:route==='sales-risk-overview'?SalesRiskOverviewPage:route==='order-outcome'?OrderOutcomePage:route==='operations-board'?OperationsBoard:route==='mobile-tasks'?MobileTasksPage:route==='mobile-receiving'?MobileReceivingPage:route==='mobile-inspection'?MobileInspectionPage:route==='mobile-approvals'?MobileApprovalsPage:route==='quality-scope'?QualityScopeWorkspace:route==='purchase-quote-compare-demo'?PurchaseQuoteCompareDemo:route==='purchase-order-draft-demo'?PurchaseOrderDraftDemo:route==='purchase-approval-demo'?PurchaseApprovalDemo:route==='purchase-revision-demo'?PurchaseRevisionDemo:route==='purchase-demand-allocation-demo'?PurchaseDemandAllocationDemo:route==='supplier-delivery-followup-workspace'?SupplierDeliveryFollowupWorkspace:route==='purchase-order-review-draft-demo'?PurchaseOrderReviewDraftDemo:route==='purchase-arrival-difference-workspace'?PurchaseArrivalDifferenceWorkspace:route==='purchase-request-demo'?PurchaseRequestDemo:route==='purchase-delivery-demo'?PurchaseDeliveryDemo:route==='purchase-journey'?PurchaseJourneyPage:route==='quality-disposition-split-demo'?QualityDispositionSplitDemo:route==='quality-exemption-demo'?QualityExemptionDemo:route==='inspection-measurement-review-demo'?InspectionMeasurementReviewDemo:route==='quality-exception-followup-demo'?QualityExceptionFollowupDemo:route==='inspection-sampling-arrangement-demo'?InspectionSamplingArrangementDemo:route==='complaint-verification-workspace'?ComplaintVerificationWorkspace:route==='incoming-inspection-queue-demo'?IncomingInspectionQueueDemo:route==='nonconforming-disposition-draft-demo'?NonconformingDispositionDraftDemo:route==='quality-standards-demo'?QualityStandardsDemo:route==='inspection-retest-demo'?InspectionRetestDemo:route==='inspection-samples-demo'?InspectionSamplesDemo:route==='complaint-measures-demo'?ComplaintMeasuresDemo:route==='quality-journey'?QualityJourneyPage:route==='settlement-source-demo'?SettlementSourceDemo:route==='tax-comparison-demo'?TaxComparisonDemo:route==='invoice-match-demo'?InvoiceMatchDemo:route==='expense-review-demo'?ExpenseReviewDemo:route==='settlement-journey'?SettlementJourneyPage:route==='process-route-draft-demo'?ProcessRouteDraftDemo:route==='engineering-impact-review-demo'?EngineeringImpactReviewDemo:route==='engineering-review-demo'?EngineeringReviewDemo:route==='material-substitution-demo'?MaterialSubstitutionDemo:route==='engineering-bom-demo'?EngineeringBomDemo:route==='drawing-spec-demo'?DrawingSpecDemo:route==='engineering-journey'?EngineeringJourneyPage:route==='shop-floor'?ShopFloorPage:route==='approval-center'?ApprovalCenterPage:route==='mold-trial-demo'?MoldTrialDemo:route==='mold-repair-demo'?MoldRepairDemo:route==='mold-custody-demo'?MoldCustodyDemo:route==='mold-life-demo'?MoldLifeDemo:route==='tooling-journey'?ToolingJourneyPage:route==='equipment-maintenance-plan-demo'?EquipmentMaintenancePlanDemo:route==='energy-sharing-demo'?EnergySharingDemo:route==='equipment-fault-draft-demo'?EquipmentFaultDraftDemo:route==='energy-usage-draft-demo'?EnergyUsageDraftDemo:route==='equipment-repair-demo'?EquipmentRepairDemo:route==='meter-replacement-demo'?MeterReplacementDemo:route==='maintenance-journey'?MaintenanceJourneyPage:route==='energy-journey'?EnergyJourneyPage:route==='payroll-sources-demo'?PayrollSourcesDemo:route==='personnel-change-demo'?PersonnelChangeDemo:route==='payroll-variance-demo'?PayrollVarianceDemo:route==='payroll-correction-demo'?PayrollCorrectionDemo:route==='personnel-history-demo'?PersonnelHistoryDemo:route==='payslip-appeal-demo'?PayslipAppealDemo:route==='people-journey'?PeopleJourneyPage:route==='document-revision-draft-demo'?DocumentRevisionDraftDemo:route==='knowledge-article-draft-demo'?KnowledgeArticleDraftDemo:route==='document-review-demo'?DocumentReviewDemo:route==='wiki-draft-demo'?WikiDraftDemo:route==='document-journey'?DocumentJourneyPage:route==='complaint-journey'?ComplaintJourneyPage:{planning:ProductionPlanIntakeWorkspace,'planning-legacy-preview':ProductionPlanIntakeWorkspace,workbench:RoleTaskHome,'customer-service':CustomerServiceWorkspace,'improvement-cases':ImprovementCasesWorkspace,'price-risk-plan':PriceRiskPlanWorkspace,'account-access':AccountAccessWorkspace,configuration:MasterImportsWorkspace,'master-imports':MasterImportsWorkspace,'rule-drafts':RuleDraftsWorkspace,'location-master':LocationMasterWorkspace,'opening-stocktake':OpeningStocktake,'opening-shipment':OpeningShipment,'opening-receivable':OpeningReceivable,'opening-payable':OpeningPayable,'work-order-summary':WorkOrderSummary,'operation-log':OperationLog,'order-calendar':OrderCalendar,'production-calendar':ProductionCalendar,'material-calendar':MaterialCalendar,'order-transfer':OrderTransfer,'stock-ledger':StockLedger,'unstarted-demand':UnstartedDemand,'theoretical-stock':TheoreticalStock,'material-variance':MaterialVariance,'spot-balance':SpotBalance,'product-flow-balance':ProductFlowBalance,'material-stats':MaterialStats,'yield-exception':YieldException,'job-system':JobSystem,'labor-quota':LaborQuota,'sales-fee-settlement':SalesFeeSettlement,'payable-import':PayableImport,'aluminium-price':AluminiumPrice,'futures-book':FuturesBook,'hedge-closing':HedgeClosing,'material-consumption':MaterialConsumption,'quick-stats':QuickStats,'customer-reconciliation':CustomerReconciliation,'aux-material':AuxMaterial,'cost-monthly':CostMonthly,'quality-policy-materials':QualityPolicyMaterialsWorkspace,'terminal-governance':TerminalGovernanceWorkspace,'configuration-governance':ConfigurationGovernanceWorkspace,reports:ManagementOverviewWorkspace,'management-overview':ManagementOverviewWorkspace,'sales-handoff':SalesHandoffWorkspace,'correction-recovery':CorrectionRecoveryWorkspace,'recovery-execution':RecoveryExecutionWorkspace,'recovery-scheduling':RecoveryPlanningWorkspace,'task-route':TaskJourneyWorkspace,'production-remainder':ProductionRemainderWorkspace,'dispatch-commitments':DispatchCommitmentsWorkspace,'production-sources':ProductionSourcesWorkspace,'production-plan-intake':ProductionPlanIntakeWorkspace,'knowledge-wiki':KnowledgeWikiWorkspace,'controlled-output':ControlledOutputWorkspace,'sales-task-route':SalesTaskRoutePage,'customer-credit-review':CustomerCreditReviewWorkspace,quotation:QuotationWorkspace,'customer-engineering':CustomerEngineeringWorkspace,'sales-orders':SalesOrdersWorkspace,'order-lifecycle':OrderLifecycleWorkspace,'engineering-change':EngineeringChangeWorkspace,'engineering-bundle':EngineeringBundleWorkspace,'engineering-parameters':ParameterProfilesWorkspace,'document-review':DocumentReviewWorkspace,'product-specification':ProductSpecificationWorkspace,'customer-demand':CustomerDemandWorkspace,'actual-observation':ActualObservationWorkspace,'payroll-settlement':PayrollSettlementWorkspace,'material-conversion':MaterialConversionWorkspace,'energy-allocation':EnergyAllocationWorkspace,'payroll-calculation':PayrollCalculationWorkspace,subcontracting:SubcontractingWorkspace,'energy-metering':EnergyMeteringWorkspace,people:PeopleQualificationsWorkspace,equipment:EquipmentCareWorkspace,'equipment-maintenance':EquipmentMaintenanceWorkspace,'equipment-qualification':EquipmentQualificationWorkspace,quality:QualityWorkspace,'quality-case':QualityCaseWorkspace,procurement:ProcurementWorkspace,finance:FinanceWorkspace,'period-close':PeriodCloseWorkspace,'purchase-order':PurchaseOrderWorkspace,inspection:InspectionWorkspace,payments:PaymentsWorkspace,warehouse:ReceivingWorkspace,'inspection-standards':InspectionStandardsWorkspace,'sales-settlement':SalesSettlementWorkspace,production:ExecutionWorkspace,reporting:ReportingWorkspace,inventory:InventoryWorkspace,tooling:ToolingWorkspace,'tooling-custody':ToolingCustodyWorkspace,'tooling-lifecycle':ToolingLifecycleWorkspace,invoicing:InvoicingWorkspace,stocktake:StocktakeWorkspace,shipping:ShippingWorkspace,'transport-delivery':TransportDeliveryWorkspace,costing:CostingWorkspace,expenses:ExpensesWorkspace}[route];
  const visibleTasks=tasks.filter(x=>`${x.id} ${x.product} ${x.process} ${x.resource}`.toLowerCase().includes(search.toLowerCase()));
  const checkIcons={source:Buildings,customer:Users,quality:ShieldCheck,site:Warning};
  const readyAction=()=>open(released?'releaseResult':scenario==='unknown'?'unknown':'release',released?'本次合成释放结果':scenario==='unknown'?'核对原释放结果':'正式释放前的条件核对');
  if(route==='provider-operations'&&!location.taskUnavailable)return <DesignReviewProvider><Suspense fallback={<div role="status">正在读取服务商工作空间…</div>}><ProviderOperations/></Suspense></DesignReviewProvider>;
  return <DesignReviewProvider><div className={`app-shell ${collapsed?'nav-collapsed':'nav-expanded'}`}>
    <aside className="sidebar" aria-label="主导航">
      <a className="brand" href="#workbench" aria-label="旭德智造MES 我的工作"><span className="brand-symbol"><Factory size={23} weight="duotone"/></span>{!collapsed&&<span><strong>旭德智造MES</strong><small>制造协同工作空间</small></span>}</a>
      <div className="nav-toggle"><IconButton icon={SidebarSimple} label={collapsed?'展开导航':'收拢导航'} onClick={()=>setCollapsed(v=>!v)} aria-expanded={!collapsed}/></div>
      
      <nav>{navGroups.flatMap(([key,label])=>[!collapsed&&<div key={`group-${key}`} className="nav-group-label">{label}</div>,...navigation.filter(item=>item.group===key).map(item=>{const Icon=item.icon;return <Hint key={item.id} text={`${item.name}：${item.description}`} className="nav-hint"><a href={`#${item.id}`} className={`nav-item ${activeDomainId===item.id?'active':''}`} aria-current={activeDomainId===item.id?'page':undefined} aria-label={item.name}><Icon size={23} weight={activeDomainId===item.id?'duotone':'regular'}/><span>{collapsed?item.short:item.name}</span></a></Hint>;})])}</nav>
      <div className="sidebar-bottom"><Hint text="个人显示偏好：导航可展开或收拢，不改变业务权限。"><button className="nav-item" onClick={()=>open('settings','显示与工作偏好')}><GearSix size={23}/><span>{collapsed?'设置':'显示与偏好'}</span></button></Hint></div>
    </aside>
    <main className="workspace">
      <TaskContextBar location={location}/>
      {showRoleTaskHandoff&&<RoleTaskHandoffBar handoff={roleTaskHandoff} route={route}/>}
      {salesReturn===route&&<aside className="task-context" aria-label="需求与报价路线"><div><small>需求与报价 · 独立案例</small><strong>继续核对当前事项</strong><span>返回路线不提交业务，也不代表两个案例已接上。</span></div><a className="button secondary" href="#sales-task-route" onClick={()=>setSalesReturn(null)}>回到需求与报价路线</a></aside>}
      {purchaseReturn===route&&<aside className="task-context" aria-label="采购办理路线"><div><small>采购需求、采购单与收货</small><strong>继续核对当前事项</strong><span>返回路线后，可选择其他采购环节。</span></div><a className="button secondary" href="#purchase-task-route" onClick={()=>setPurchaseReturn(null)}>回到采购办理路线</a></aside>}
      {financeReturn===route&&<aside className="task-context" aria-label="结算与收付款路线"><div><small>结算、发票、收付款与核销</small><strong>继续核对当前事项</strong><span>返回路线后，可选择其他财务环节。</span></div><a className="button secondary" href="#finance-task-route" onClick={()=>setFinanceReturn(null)}>回到财务办理路线</a></aside>}
      {qualityReturn===route&&<aside className="task-context" aria-label="检验与处置路线"><div><small>检验标准、采样测量与质量处置</small><strong>继续核对当前事项</strong><span>返回路线后，可选择其他质量环节。</span></div><a className="button secondary" href="#quality-task-route" onClick={()=>setQualityReturn(null)}>回到检验与处置路线</a></aside>}
      {warehouseReturn===route&&<aside className="task-context" aria-label="仓储办理路线"><div><small>收货、库存与发货</small><strong>继续核对当前事项</strong><span>返回路线后，可选择其他仓储环节。</span></div><a className="button secondary" href="#warehouse-task-route" onClick={()=>setWarehouseReturn(null)}>回到仓储办理路线</a></aside>}
      {engineeringReturn===route&&<aside className="task-context" aria-label="产品工程办理路线"><div><small>客户工程、产品规格与工艺</small><strong>继续核对当前资料</strong><span>返回路线后，可选择其他工程环节。</span></div><a className="button secondary" href="#engineering-task-route" onClick={()=>setEngineeringReturn(null)}>回到产品工程路线</a></aside>}
      {peopleReturn===route&&<aside className="task-context" aria-label="人事薪资办理路线"><div><small>人员资料、薪资计算与结算</small><strong>继续核对当前资料</strong><span>返回路线后，可选择其他人事薪资环节。</span></div><a className="button secondary" href="#people-task-route" onClick={()=>setPeopleReturn(null)}>回到人事薪资路线</a></aside>}
      {documentReturn===route&&<aside className="task-context" aria-label="文件与知识办理路线"><div><small>文件审阅、岗位知识与受控输出</small><strong>继续核对当前资料</strong><span>返回路线后，可选择其他文控环节。</span></div><a className="button secondary" href="#document-task-route" onClick={()=>setDocumentReturn(null)}>回到文件与知识路线</a></aside>}
      {equipmentReturn===route&&<aside className="task-context" aria-label="设备与能源路线"><div><small>设备、维修、能源与终端</small><strong>继续查看当前资料</strong><span>返回路线后，可选择其他设备或能源工作区。</span></div><a className="button secondary" href="#equipment-task-route" onClick={()=>setEquipmentReturn(null)}>回到设备与能源路线</a></aside>}
      {managementReturn===route&&<aside className="task-context" aria-label="经营查看与跟进路线"><div><small>指标、改进、风险与报表</small><strong>继续查看当前资料</strong><span>返回路线后，可选择其他经营工作区。</span></div><a className="button secondary" href="#management-task-route" onClick={()=>setManagementReturn(null)}>回到经营查看路线</a></aside>}
      {toolingReturn===route&&<aside className="task-context" aria-label="模具办理路线"><div><small>模具资料、交接与维修</small><strong>继续核对当前模具</strong><span>返回路线后，可选择其他模具工作区。</span></div><a className="button secondary" href="#tooling-task-route" onClick={()=>setToolingReturn(null)}>回到模具办理路线</a></aside>}
      {adminReturn===route&&<aside className="task-context" aria-label="系统管理工作路线"><div><small>账号、资料、规则与终端</small><strong>继续核对当前资料</strong><span>返回路线后，可选择其他系统管理工作区。</span></div><a className="button secondary" href="#admin-task-route" onClick={()=>setAdminReturn(null)}>回到系统管理路线</a></aside>}
      {productionReturn===route&&<aside className="task-context" aria-label="生产任务路线"><div><small>生产计划、派工与报工</small><strong>继续查看当前生产任务</strong><span>返回路线后，可选择其他生产环节。</span></div><a className="button secondary" href="#production-task-route" onClick={()=>setProductionReturn(null)}>回到生产任务路线</a></aside>}
      {correctionJourneyReturn===route&&<aside className="task-context" aria-label="生产记录差异跟进"><div><small>报工、质量与后续处理</small><strong>继续查看当前环节</strong><span>返回后可选择其他处理环节。</span></div><a className="button secondary" href="#correction-journey" onClick={()=>setCorrectionJourneyReturn(null)}>回到生产记录差异跟进</a></aside>}
      {planningComparisonReturn===route&&<aside className="task-context" aria-label="排程方案比较"><div><small>排程方案比较</small><strong>继续查看当前方案</strong><span>返回后保留刚才选择的方案。</span></div><a className="button secondary" href="#planning-comparison" onClick={()=>setPlanningComparisonReturn(null)}>回到排程方案比较</a></aside>}
      {planningJourneyReturn===route&&<aside className="task-context" aria-label="齐套与排程跟进"><div><small>物料、排程与派工</small><strong>继续查看当前环节</strong><span>返回后可选择其他计划环节。</span></div><a className="button secondary" href="#planning-journey" onClick={()=>setPlanningJourneyReturn(null)}>回到齐套与排程跟进</a></aside>}
      {transportPreviewReturn===route&&<aside className="task-context" aria-label="运输签收案例"><div><small>运输与签收</small><strong>继续查看当前情形</strong><span>返回后可选择其他运输情形。</span></div><a className="button secondary" href="#transport-preview" onClick={()=>setTransportPreviewReturn(null)}>回到运输签收案例</a></aside>}
      {energyAllocationPreviewReturn===route&&<aside className="task-context" aria-label="能源用量分摊案例"><div><small>能源用量分摊</small><strong>继续查看车间用量</strong><span>返回后可选择其他车间。</span></div><a className="button secondary" href="#energy-allocation-preview" onClick={()=>setEnergyAllocationPreviewReturn(null)}>回到用量分摊案例</a></aside>}
      {warehouseJourneyReturn===route&&<aside className="task-context" aria-label="库存与交付跟进"><div><small>库存、盘点与交付</small><strong>继续查看当前环节</strong><span>返回后可选择其他仓储环节。</span></div><a className="button secondary" href="#warehouse-journey" onClick={()=>setWarehouseJourneyReturn(null)}>回到库存与交付跟进</a></aside>}
      {improvementJourneyReturn===route&&<aside className="task-context" aria-label="经营风险与改进跟进"><div><small>指标、问题与改进措施</small><strong>继续查看当前环节</strong><span>返回后可选择其他改进环节。</span></div><a className="button secondary" href="#improvement-journey" onClick={()=>setImprovementJourneyReturn(null)}>回到经营改进跟进</a></aside>}
      {subcontractJourneyReturn===route&&<aside className="task-context" aria-label="委外加工跟进"><div><small>委外加工、回收与检验</small><strong>继续查看当前环节</strong><span>返回后可选择其他委外环节。</span></div><a className="button secondary" href="#subcontract-journey" onClick={()=>setSubcontractJourneyReturn(null)}>回到委外加工跟进</a></aside>}
      {productionJourneyReturn===route&&<aside className="task-context" aria-label="生产单跟进"><div><small>计划、现场与报工</small><strong>继续查看当前环节</strong><span>返回后可选择其他生产环节。</span></div><a className="button secondary" href="#production-journey" onClick={()=>setProductionJourneyReturn(null)}>回到生产单跟进</a></aside>}
      {salesRiskReturn===route&&<aside className="task-context" aria-label="订单履约跟进"><div><small>交期、生产与结算</small><strong>继续查看当前事项</strong><span>返回后可选择其他跟进事项。</span></div><a className="button secondary" href="#sales-risk-overview" onClick={()=>setSalesRiskReturn(null)}>回到履约风险与交接</a></aside>}
      {qualityPreviewReturn===route&&<aside className="task-context" aria-label="质量处置建议"><div><small>质量处置建议案例</small><strong>继续查看处理建议</strong><span>返回后保留刚才填写的内容。</span></div><a className="button secondary" href="#quality-disposition-preview" onClick={()=>setQualityPreviewReturn(null)}>回到质量处置建议</a></aside>}{expensePreviewReturn===route&&<aside className="task-context" aria-label="费用申请案例"><div><small>费用申请案例</small><strong>继续查看申请预览</strong><span>返回后保留刚才填写的内容。</span></div><a className="button secondary" href="#expense-preview" onClick={()=>setExpensePreviewReturn(null)}>回到费用申请案例</a></aside>}{orderChangePreviewReturn===route&&<aside className="task-context" aria-label="交期变更对比"><div><small>订单交期变更</small><strong>继续查看调整对比</strong><span>返回后保留刚才填写的内容。</span></div><a className="button secondary" href="#order-change-preview" onClick={()=>setOrderChangePreviewReturn(null)}>回到交期变更对比</a></aside>}
      {orderOutcomeReturn===route&&<aside className="task-context" aria-label="订单交付结果"><div><small>订单交付结果与历史</small><strong>继续查看当前资料</strong><span>返回后可继续查看交付结果。</span></div><a className="button secondary" href="#order-outcome" onClick={()=>setOrderOutcomeReturn(null)}>回到订单交付结果</a></aside>}
      {orderPreparationReturn===route&&<aside className="task-context" aria-label="订单交付准备"><div><small>订单交付准备</small><strong>继续查看当前资料</strong><span>返回后可继续查看准备内容。</span></div><a className="button secondary" href="#order-preparation" onClick={()=>setOrderPreparationReturn(null)}>回到订单交付准备</a></aside>}
      {orderJourneyReturn===route&&<aside className="task-context" aria-label="销售订单跟进"><div><small>订单、生产计划与发货</small><strong>继续查看当前环节</strong><span>返回后可选择其他订单跟进环节。</span></div><a className="button secondary" href="#order-journey" onClick={()=>setOrderJourneyReturn(null)}>回到订单跟进</a></aside>}
      {mobileReturn===route&&<aside className="task-context" aria-label="交接任务"><div><small>交接任务</small><strong>继续查看当前事项</strong><span>返回后可查看原交接内容。</span></div><a className="button secondary" href="#mobile-tasks" onClick={()=>setMobileReturn(null)}>回到交接任务</a></aside>}
      {mobileReceivingReturn===route&&<aside className="task-context" aria-label="到货收货"><div><small>到货收货</small><strong>继续查看当前收货单</strong><span>返回后可查看原收货资料。</span></div><a className="button secondary" href="#mobile-receiving" onClick={()=>setMobileReceivingReturn(null)}>回到到货收货</a></aside>}
      {mobileInspectionReturn===route&&<aside className="task-context" aria-label="检验任务"><div><small>检验任务</small><strong>继续查看当前检验批次</strong><span>返回后可查看原检验资料。</span></div><a className="button secondary" href="#mobile-inspection" onClick={()=>setMobileInspectionReturn(null)}>回到检验任务</a></aside>}
      {mobileApprovalReturn===route&&<aside className="task-context" aria-label="待我审阅"><div><small>待我审阅</small><strong>继续查看当前事项</strong><span>返回后可查看原审阅资料。</span></div><a className="button secondary" href="#mobile-approvals" onClick={()=>setMobileApprovalReturn(null)}>回到审阅事项</a></aside>}
      {purchaseJourneyReturn===route&&<aside className="task-context" aria-label="采购到货跟进"><div><small>采购、收货与检验</small><strong>继续查看当前环节</strong><span>返回后可选择其他采购跟进环节。</span></div><a className="button secondary" href="#purchase-journey" onClick={()=>setPurchaseJourneyReturn(null)}>回到采购到货跟进</a></aside>}
      {qualityJourneyReturn===route&&<aside className="task-context" aria-label="来料质量跟进"><div><small>检验、隔离与质量处置</small><strong>继续查看当前环节</strong><span>返回后可选择其他质量跟进环节。</span></div><a className="button secondary" href="#quality-journey" onClick={()=>setQualityJourneyReturn(null)}>回到来料质量跟进</a></aside>}
      {settlementJourneyReturn===route&&<aside className="task-context" aria-label="结算收款跟进"><div><small>结算、发票、收款与核销</small><strong>继续查看当前环节</strong><span>返回后可选择其他结算跟进环节。</span></div><a className="button secondary" href="#settlement-journey" onClick={()=>setSettlementJourneyReturn(null)}>回到结算收款跟进</a></aside>}
      {engineeringJourneyReturn===route&&<aside className="task-context" aria-label="工程资料跟进"><div><small>客户要求、产品规格与生产准备</small><strong>继续查看当前环节</strong><span>返回后可选择其他工程资料环节。</span></div><a className="button secondary" href="#engineering-journey" onClick={()=>setEngineeringJourneyReturn(null)}>回到工程资料跟进</a></aside>}
      {shopFloorReturn===route&&<aside className="task-context" aria-label="现场生产任务"><div><small>生产单、工序与设备</small><strong>继续查看当前任务</strong><span>返回后可查看原生产任务。</span></div><a className="button secondary" href="#shop-floor" onClick={()=>setShopFloorReturn(null)}>回到现场生产任务</a></aside>}
      {approvalReturn===route&&<aside className="task-context" aria-label="审阅事项"><div><small>审阅事项</small><strong>继续查看当前资料</strong><span>返回后可查看原审阅事项。</span></div><a className="button secondary" href="#approval-center" onClick={()=>setApprovalReturn(null)}>回到审阅事项</a></aside>}
      {toolingJourneyReturn===route&&<aside className="task-context" aria-label="模具交接与维护跟进"><div><small>模具资料、交接与维护</small><strong>继续查看当前环节</strong><span>返回后可选择其他模具跟进环节。</span></div><a className="button secondary" href="#tooling-journey" onClick={()=>setToolingJourneyReturn(null)}>回到模具跟进</a></aside>}
      {maintenanceJourneyReturn===route&&<aside className="task-context" aria-label="设备维修与现场跟进"><div><small>设备、维修、检查与现场</small><strong>继续查看当前环节</strong><span>返回后可选择其他维修跟进环节。</span></div><a className="button secondary" href="#maintenance-journey" onClick={()=>setMaintenanceJourneyReturn(null)}>回到设备维修跟进</a></aside>}
      {energyJourneyReturn===route&&<aside className="task-context" aria-label="能源读数与用量跟进"><div><small>计量、分摊、成本与经营</small><strong>继续查看当前环节</strong><span>返回后可选择其他能源资料环节。</span></div><a className="button secondary" href="#energy-journey" onClick={()=>setEnergyJourneyReturn(null)}>回到能源用量跟进</a></aside>}
      {peopleJourneyReturn===route&&<aside className="task-context" aria-label="人员与薪资跟进"><div><small>人员资料、工资草算与结算</small><strong>继续查看当前环节</strong><span>返回后可选择其他人事薪资环节。</span></div><a className="button secondary" href="#people-journey" onClick={()=>setPeopleJourneyReturn(null)}>回到人员与薪资跟进</a></aside>}
      {documentJourneyReturn===route&&<aside className="task-context" aria-label="文件与岗位知识跟进"><div><small>文件、知识、阅读与输出</small><strong>继续查看当前环节</strong><span>返回后可选择其他文件与知识环节。</span></div><a className="button secondary" href="#document-journey" onClick={()=>setDocumentJourneyReturn(null)}>回到文件知识跟进</a></aside>}
      {complaintJourneyReturn===route&&<aside className="task-context" aria-label="客户问题与整改跟进"><div><small>客户反馈、质量调查与整改</small><strong>继续查看当前环节</strong><span>返回后可选择其他客户问题跟进环节。</span></div><a className="button secondary" href="#complaint-journey" onClick={()=>setComplaintJourneyReturn(null)}>回到客户问题跟进</a></aside>}
      {location.navigationNotice&&(route!=='warehouse'||location.taskUnavailable)&&<div className="inline-note warning" role="status" aria-live="polite">{location.navigationNotice}</div>}
      {!isLoginPage&&<header className="topbar"><div className="breadcrumbs"><a href="#workbench">我的工作</a>{activeDomainId!=='workbench'&&<><span>/</span><a href={`#${activeDomainId}`}>{isPlanning?'计划':navigation.find(x=>x.id===activeDomainId)?.name}</a></>}{isPlanning&&<><span>/</span><strong>候选评审</strong></>}{!isPlanning&&currentNav.id!==activeDomainId&&<><span>/</span><strong>{currentNav.name}</strong></>}</div><div className="account-area"><span className="demo-badge" title="本原型为方案演示：客户名称、订单号、金额均为虚构演示数据，不代表任何真实企业业务">演示数据 · 非真实业务</span><a className="topbar-search" href="#task-search" aria-label="查找工作区与任务"><MagnifyingGlass size={17}/><span>查找</span></a><Hint text="当前工作范围：一厂。"><span className="site-label">一厂 <CaretDown size={14}/></span></Hint><span className="account-divider"/><button type="button" className="account-button" onClick={()=>{window.location.hash='#session-preview';}} title="切换人员与工作范围"><span className="avatar">{login?.person?login.person.slice(0,1):'张'}</span><span className="account-text"><strong>{login?.person||'张工'}</strong><small>{login?.roleName||'我的工作'}</small></span><CaretDown size={13}/></button></div></header>}
      {!isLoginPage&&<BusinessChainNavigation route={route} parentRoute={parentRoute}/>}
      {parentRoute==='planning'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="计划工作区"><Hint text="逐行说明订单和备库来源，完整编制后交独立审核；正式发布才登记生产来源，不自动派工、预约或领料。"><a href="#production-sources" aria-current={route==='production-sources'?'page':undefined}>需求齐套与生产来源</a></Hint><Hint text="接收本会话已发布生产单的原回执与来源分量；未齐排程依据逐项补齐，不套用另一候选。"><a href="#production-plan-intake" aria-current={route==='production-plan-intake'?'page':undefined}>生产单排程接收</a></Hint><Hint text="核冻结依据和资源约束，比较排程候选；正式安排、派工接受及现场发生分别办理。"><a href="#planning" aria-current={route==='planning'?'page':undefined}>冻结仿真与排程</a></Hint><Hint text="读取已发布的工序安排、资源预约、材料承诺和并行前置，分清责任交接与现场实际；本页不重复派工或再次预留材料。"><a href="#dispatch-commitments" aria-current={route==='dispatch-commitments'?'page':undefined}>派工分解与资源材料承诺</a></Hint><Hint text="核已完成、关闭、移出与原可处理量后，只处理尚未发生的余量；重开产生新意图，旧预约、实际占用及物料事实分别保留。"><a href="#production-remainder" aria-current={route==='production-remainder'?'page':undefined}>余量重排、关闭与重开</a></Hint><DesignTool title="计划工作区与后续环节的边界"><a href="#planning-legacy-preview" aria-current={route==='planning-legacy-preview'?'page':undefined}>打开历史固定布局预览（不接业务账本）</a><p>各独立案例只核本任务职责；同对象跨岗交接须走指定任务来源，不借另一候选。</p></DesignTool></nav>}
      {isPlanning ? <>
        <section className="page-heading"><p role="status" className="inline-note warning">历史固定布局预览：以下勾选与结果仅保留界面案例，不产生生产单排程、独立批准或释放回执。正常办理请进入“冻结仿真与排程”。</p><div className="title-row"><h1>历史排程布局预览</h1><Hint text="办理场景切换；不是原业务的重置、撤销或重试。"><button className="candidate-selector" onClick={()=>open('candidate','本次候选与场景')}>{scenario==='incomplete'?'准备草案（未形成候选）':'A 候选方案（已选中）'}<CaretDown size={15}/></button></Hint></div><div className="status-line"><span><i className="dot blue"/>输入{scenario==='incomplete'?'待补齐':'已冻结'}</span><span><i className={`dot ${scenario==='feasible'?'green':'amber'}`}/>{current.status}</span><span><i className="dot amber"/>{released?'正式排程已登记 · 待现场核实':scenario==='unknown'?'原释放结果待核':'尚未正式释放'}</span></div><div className="metadata"><span><CalendarBlank/>{scenario==='incomplete'?'输入准备':'冻结时间'} <strong>{scenario==='incomplete'?'未形成完整冻结':'2026-10-25 10:20'}</strong></span><b/><span><Clock/>计划时段 <strong>2026-10-26 周一 08:00 — 16:00</strong></span><b/><span><Buildings/>组织 <strong>一厂</strong></span></div></section>
        <section className={`journey-strip ${routeOpen?'':'compact'}`} aria-label="全程办理路线"><Hint text="办理前查看全程步骤、各岗责任、先决条件和完成证据。"><button className="journey-label" onClick={()=>open('journey','开始前，先看完整办理路线')}><strong>全程办理路线</strong><small>当前：{journey[currentIndex].name}</small></button></Hint><div className="journey-steps">{journey.map((step,i)=><Hint key={step.name} text={`${step.name}：${step.preparation}`}><button className={`journey-step ${i===currentIndex?'current':i<currentIndex?'finished':''}`} onClick={()=>open('step',step.name,{...step,index:i})}><span className="step-top"><span className="step-circle">{i<currentIndex?<Check size={16} weight="bold"/>:i+1}</span><strong>{step.name}</strong></span>{routeOpen&&<small>{step.short}</small>}</button></Hint>)}</div><IconButton icon={routeOpen?CaretDown:CaretRight} label={routeOpen?'收拢路线说明':'展开路线说明'} onClick={()=>setRouteOpen(v=>!v)}/></section>
        {(scenario!=='feasible'||released)&&<div role="status" className={`notice ${released?'positive':''}`}><Info size={20}/><span>{released?'本次合成正式排程已登记。资源预约、材料预留与现场实际执行仍是不同事实。':current.note}</span><button onClick={()=>released?open('releaseResult','本次合成释放结果'):readyAction()}>{released?'查看结果与下一责任':'查看处理路径'}<ArrowRight size={15}/></button></div>}
        <div className="planning-grid">
          <div className="planning-primary"><section className="surface task-section"><header className="section-heading"><h2>{scenario==='incomplete'?'准备草案任务清单':'候选方案任务清单'}</h2><span>共 <strong>3</strong> 项任务，<strong>1240 kg</strong></span></header><div className="table-scroll"><table><thead><tr><th>#</th><th>订单/任务号</th><th>工序</th><th>产品/规格</th><th className="number">数量</th><th>设备资源</th><th>计划开始</th><th>计划结束</th><th>状态</th><th>操作</th></tr></thead><tbody>{tasks.map((task,i)=><tr key={task.id}><td>{i+1}</td><td><Hint text={`${task.id}：查看任务量、固定工程依据、资源安排与当前责任。`}><button className="table-id" onClick={()=>open('task',task.id,task)}>{task.id}</button></Hint></td><td>{task.process}</td><td>{task.product}</td><td className="number">{task.quantity} kg</td><td>{task.resource}</td><td>2026-10-26<br/>{task.start}</td><td>2026-10-26<br/>{task.end}</td><td><span className={`table-status ${scenario==='feasible'?'':'warning'}`}><i className="dot"/>{released?'已释放':scenario==='feasible'?'仿真可行':'待核'}</span></td><td><Hint text={`查看${task.id}的固定工程依据、物料与当前办理责任。`}><button className="link" onClick={()=>open('task',task.id,task)} aria-label={`核对${task.id}的排程任务与依据`}>核对任务</button></Hint></td></tr>)}</tbody></table></div></section>
          <section className="surface schedule-section"><header className="section-heading"><h2>{scenario==='incomplete'?'准备时段草案':'排程时段概览'} <span>{scenario==='incomplete'?'（未形成候选）':'（候选方案 A）'}</span></h2><Hint text="本次冻结安排窗口；查看其它日期需另行准备输入。"><button className="date-control" onClick={()=>open('input','本次冻结输入与时段')}><CaretLeft size={14}/>2026-10-26 周一<CaretRight size={14}/></button></Hint></header><div className="schedule-scroll"><div className="schedule"><div className="time-heading"><span>时间</span>{Array.from({length:9},(_,i)=><span key={i}>{String(i+8).padStart(2,'0')}:00</span>)}</div><div className="resource-caption">设备资源</div>{tasks.map(task=><div className="resource-row" key={task.id}><div className="resource-name"><strong>{task.resource}</strong><span>{task.resourceName}</span></div><div className="time-track"><Hint className="time-hint" text={`${task.id}：${task.resource}，${task.start}—${task.end}，点击核对任务依据。`}><button style={{left:task.start==='10:00'?'25%':'0%',width:'25%'}} onClick={()=>open('task',task.id,task)} className="time-block"><strong>{task.id} <span>{task.quantity} kg</span></strong><small>{task.start} — {task.end}</small></button></Hint></div></div>)}</div></div></section></div>
          <aside className="release-context surface"><div className="release-title"><h2>{released?'释放结果与现场接力':scenario==='unknown'?'原释放结果待核':'正式释放前'}</h2><span className={`badge ${released?'success':''}`}><i className="dot"/>{released?'已登记待执行':scenario==='unknown'?'原结果待核':'尚未正式释放'}</span></div><p className="context-intro">{released?'本次合成排程已登记，请将原任务与未完条件交给现场负责人。':scenario==='feasible'?'仿真结果说明该方案在冻结输入下可行。请核对当前条件，完成必要复核后再正式释放。':current.note}</p><div className="context-actions"><button className="button primary" onClick={released?()=>open('releaseResult','本次合成释放结果'):readyAction}><FileText size={21}/>{released?'查看释放结果':scenario==='unknown'?'核对原释放结果':'核对释放条件'}</button><button className="button" onClick={()=>open('input','本次冻结输入与时段')}><FileText size={20}/>查看冻结输入</button></div><section className="checks-section"><h3>释放条件核对</h3><p>以下条件需在正式释放前完成复核。仿真可行不等于正式释放。</p><div className="check-list">{checks.map(check=>{const Icon=checkIcons[check.id];return <Hint key={check.id} text={`${check.title}：${check.description}；下一责任 ${check.owner}。`}><button className="check-row" onClick={()=>open('check',check.title,check)}><Icon size={25}/><span className="check-label"><strong>{check.title}</strong><small>{check.description}</small></span><span className={`check-state ${done[check.id]?'verified':''}`}><i className="dot"/>{done[check.id]?'已核对':'待重核'}</span><CaretRight size={15}/></button></Hint>;})}</div></section><div className="next-owner"><strong>下一步负责人</strong><Users size={20}/><span>生产计划&nbsp; 张工</span><small>{released?'交现场核实实际开工条件':scenario==='unknown'?'核对原尝试，等待原结果确认':scenario==='feasible'?'核对释放条件并准备正式释放':'先补齐当前阻断的依据'}</small></div><section className="context-note"><div className="task-boundary"><strong>释放、预约与开工的区别</strong><p>仿真可行不等于正式释放；正式释放形成任务与资源预约；预约不是领料，现场仍需核实条件；正式释放不自动开机。</p></div><button className="link ai-action" onClick={()=>open('ai','解释此方案')}><Sparkle size={19}/>解释此方案（AI）</button></section></aside>
        </div>
      </> : DomainView ? <>{parentRoute==='configuration'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="受控配置工作区"><Hint text="编制完整业务参数与范围；保存草稿不授正式规则或业务效力。"><a href="#rule-drafts" aria-current={route==='rule-drafts'?'page':undefined}>规则参数编制</a></Hint><Hint text="按完整固定采纳与原件编制新的质量材料；旧稿保持原样，保存后仍需独立校验、审核与原生转换。"><a href="#quality-policy-materials" aria-current={route==='quality-policy-materials'?'page':undefined}>质量完整材料编制</a></Hint><Hint text="核原文件、完整业务单元和原批准；预览、法人场地资料、期初与停用分责。"><a href="#master-imports" aria-current={['configuration','master-imports'].includes(route)?'page':undefined}>主资料与受控导入</a></Hint><Hint text="软件身份、设备来源、绑定与范围内消息分开；登记不授业务权，通知不代完成。"><a href="#terminal-governance" aria-current={route==='terminal-governance'?'page':undefined}>终端设备与内部通知</a></Hint><Hint text="按准确职责校验、评估、独立审核与治理能力；质量内部阶段只做诊断，由原组合任务自动带过来。"><a href="#configuration-governance" aria-current={route==='configuration-governance'?'page':undefined}>校验审批与能力治理</a></Hint></nav>}{parentRoute==='reports'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="经营阅读工作区"><Hint text="先核范围、计算方式、两个截止时间和完整来源；本页只读，风险解释不代业务批准。"><a href="#management-overview" aria-current={['reports','management-overview'].includes(route)?'page':undefined}>经营指标与风险解释</a></Hint><Hint text="计划、本人接责、措施、领域原结果、独立验证与关闭各自形成事实；本页不代原领域办理。"><a href="#improvement-cases" aria-current={route==='improvement-cases'?'page':undefined}>跨部门决策与改进闭环</a><a href="#price-risk-plan" aria-current={route==='price-risk-plan'?'page':undefined}>价格敞口套保与资金计划</a></Hint><Hint text="报表生成、模板审核、下载和打印分别办理，目录名称不表示文件已生成。"><a href="#controlled-output" aria-current={route==='controlled-output'?'page':undefined}>模板与受控输出</a></Hint></nav>}{parentRoute==='document-review'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="文件与知识工作区"><Hint text="上传、检疫、修订、独立审阅与有权读取分别办理。"><a href="#document-review" aria-current={route==='document-review'?'page':undefined}>文件与审阅</a></Hint><Hint text="来源编制、独立发布、固定入库和本人阅读分责；知识不代业务批准。"><a href="#knowledge-wiki" aria-current={route==='knowledge-wiki'?'page':undefined}>岗位知识库</a></Hint><Hint text="先核数据集、模板和公式的原版及独立审核，再安排文件生成；文件备好、下载和实际打印分别办理。"><a href="#controlled-output" aria-current={route==='controlled-output'?'page':undefined}>报表模板与受控输出</a></Hint></nav>}{parentRoute==='customer-demand'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="销售工作区"><Hint text="需求编制、授权和分批转单，客户身份与信用分开核。"><a href="#customer-demand" aria-current={route==='customer-demand'?'page':undefined}>客户与需求</a></Hint><Hint text="额度、账龄、占用与例外一起看；只出结论与条件，不代报价或订单批准，也不做收款核销。"><a href="#customer-credit-review" aria-current={route==='customer-credit-review'?'page':undefined}>信用审核</a></Hint><Hint text="核价格的计算方式和独立审价；发布不代表客户接受，反向不付款退款。"><a href="#quotation" aria-current={route==='quotation'?'page':undefined}>报价与审价</a></Hint><Hint text="先编完整订单，按独立批准形成订单，再分别确认分批交付和发布商业条款。"><a href="#sales-orders" aria-current={route==='sales-orders'?'page':undefined}>订单与分批交付</a></Hint><Hint text="先核完整变更与独立批准，再应用；关闭和恢复只处理原有界余量，不倒回发货或自动恢复原资源。"><a href="#order-lifecycle" aria-current={route==='order-lifecycle'?'page':undefined}>订单变更与余量</a></Hint><Hint text="客户代表有权、客户原话、独立核验与内部采用分别办理；逐项条件和当前限制仍影响后续用途。"><a href="#customer-engineering" aria-current={route==='customer-engineering'?'page':undefined}>客户工程确认</a></Hint><Hint text="按当前承诺批次和各域原件跟进未完责任；此页只读，接收、发货与结算仍由准确责任域办理。"><a href="#sales-handoff" aria-current={route==='sales-handoff'?'page':undefined}>履约风险与岗位交接</a></Hint></nav>}{parentRoute==='product-specification'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="工程工作区"><Hint text="按固定图纸和定义编制技术草稿，不改原正式版本。"><a href="#product-specification" aria-current={route==='product-specification'?'page':undefined}>规格与参数编制</a></Hint><Hint text="先编工序先后和参数，再把用料绑定到已保存的路线。整包审核发布仍在制作，草稿不能直接用于生产。"><a href="#engineering-bundle" aria-current={route==='engineering-bundle'?'page':undefined}>路线与用料编制</a></Hint><Hint text="先编完整工序参数清单，按原正文独立审核后发布固定版本；发布清单不自动更新旧路线。"><a href="#engineering-parameters" aria-current={route==='engineering-parameters'?'page':undefined}>工序参数清单</a></Hint><Hint text="先核完整影响范围再独立批准；预览和等价规则都不直接改在制实物。"><a href="#engineering-change" aria-current={route==='engineering-change'?'page':undefined}>工程变更与适用范围</a></Hint></nav>}{parentRoute==='people'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="人事与薪资工作区"><Hint text="档案、有效任职、合同与资格分开；行政归口不代真实雇主，今天离职不抹历史劳动。"><a href="#people" aria-current={route==='people'?'page':undefined}>任职与资格</a></Hint><Hint text="核原劳动、历史任职与固定规则，冻结草算并比较来源差异；草算不发布工资责任或发款。"><a href="#payroll-calculation" aria-current={route==='payroll-calculation'?'page':undefined}>工资与提成草算</a></Hint><Hint text="调整草稿不改变责任；正式发布与原成功款项清偿分别核，申诉获批不代表整批工资获批。"><a href="#payroll-settlement" aria-current={route==='payroll-settlement'?'page':undefined}>工资发布与清偿</a></Hint><small>薪资与提成按各自目的获权</small><DesignTool title="人事资料边界"><small>独立业务数据</small></DesignTool></nav>}{parentRoute==='procurement'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="采购工作区"><Hint text="先核准逐行需求、审核指定报价，完成后才进入采购单编制。"><a href="#procurement" aria-current={route==='procurement'?'page':undefined}>需求与报价核准</a></Hint><span aria-hidden="true">→</span><Hint text="承接获准需求，保存完整草稿与修订，再复核全部行签发；各页独立业务数据，不自动搬用前页结果。"><a href="#purchase-order" aria-current={route==='purchase-order'?'page':undefined}>采购单编制与签发</a></Hint><Hint text="协议与新承诺、真实发出和分次回收、并行辅料及商业核价分别办理；签发不代表实物已发生。"><a href="#subcontracting" aria-current={route==='subcontracting'?'page':undefined}>委外协议与交接</a></Hint><Hint text="独立转换没有生产工序；逐炉输入、逐输出归属、损耗与双量纲对账分别办理，不把绑定原实收再入库。"><a href="#material-conversion" aria-current={route==='material-conversion'?'page':undefined}>废铝换棒与转换</a></Hint><DesignTool title="工作区资料边界"><small>各工作区使用独立业务数据</small></DesignTool></nav>}{parentRoute==='quality'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="质量工作区"><Hint text="先核来源，编制发布标准与方法，再按明确正式版准备并开立检验。新发布不改旧固定历史。"><a href="#inspection-standards" aria-current={route==='inspection-standards'?'page':undefined}>标准与检验准备</a></Hint><span aria-hidden="true">→</span><Hint text="先核样件与实际测量，再保原值、选择依据与结果版本；不直接放行库存。"><a href="#inspection" aria-current={route==='inspection'?'page':undefined}>采样、原值与检验结果</a></Hint><span>需处置时 →</span><Hint text="不通过或隔离后，分别整理处置、独立审阅，再另办有界用途放行。"><a href="#quality" aria-current={route==='quality'?'page':undefined}>隔离品用途与处置</a></Hint><a href="#quality-scope" aria-current={route==='quality-scope'?'page':undefined}>免检与件质量</a><Hint text="登记客户问题、落实措施、独立验证效果，再核客户回应和批准关闭；关闭不自动退货、退款或放行库存。"><a href="#quality-case" aria-current={route==='quality-case'?'page':undefined}>客诉与整改验证</a></Hint><DesignTool title="工作区资料边界"><small>各工作区使用独立业务数据</small></DesignTool></nav>}{parentRoute==='finance'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="资金工作区"><Hint text="结账前核完整未结责任；确需更正时只在批准范围和时窗内有限重开，执行后还需重新核对结账。"><a href="#period-close" aria-current={route==='period-close'?'page':undefined}>期间结账与受控更正</a></Hint><Hint text="核真实交付来源、原价税和接受容量，确认债务或贷项；不自动开票、收款或核销。"><a href="#sales-settlement" aria-current={route==='sales-settlement'?'page':undefined}>销售结算与来源</a></Hint><span>分责办理 ·</span><Hint text="核对外部已开具税票与原债务分量，另记作废证据；关闭和有限重开分别办理，不代开票、收付款或核销。"><a href="#invoicing" aria-current={route==='invoicing'?'page':undefined}>税票登记与期间审核</a></Hint><span>分责办理 ·</span><Hint text="记录已发生的真实收付；票据观察、用途准入与计划预测分别办理。本页办理不发送银行指令。"><a href="#payments" aria-current={route==='payments'?'page':undefined}>实际收付、票据与计划</a></Hint><span aria-hidden="true">→</span><Hint text="从原资金与真实债务核对有界分量；核销不是付款，反核销不是退款。"><a href="#finance" aria-current={route==='finance'?'page':undefined}>资金与债务核销</a></Hint><Hint text="核五源、期初和真实分母，完整才冻结成本版；发布读取原结果并核当前发布头，材料用途重归与物量、付款分责。"><a href="#costing" aria-current={route==='costing'?'page':undefined}>成本核算与用途链</a></Hint><Hint text="分清报销、外部应付和内部预提；准确修订获准才形成正式费用，六类用途及双版本独立核对，费用控制不发付款退款。"><a href="#expenses" aria-current={route==='expenses'?'page':undefined}>费用、报销与用途控制</a></Hint><DesignTool title="工作区资料边界"><small>各工作区使用独立业务数据</small></DesignTool></nav>}{parentRoute==='equipment'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="设备工作区"><Hint text="设备定义与生产资源是不同身份；容量、日历用于计划，实际投用后仍需独立验收和资格。"><a href="#equipment" aria-current={route==='equipment'?'page':undefined}>设备定义、能力与投用</a></Hint><Hint text="报障、本人接单、实际开工与材料分别留事实；完工仍待独立验收，不自动恢复资格、清占用或再领材料。"><a href="#equipment-maintenance" aria-current={route==='equipment-maintenance'?'page':undefined}>报障、维修与备件</a></Hint><Hint text="安全、功能与产品试产各留原值；同依据必要验收齐后另办有限恢复，不自动开机、清占用或结束所有停机。"><a href="#equipment-qualification" aria-current={route==='equipment-qualification'?'page':undefined}>独立复验与有限恢复</a></Hint><Hint text="原观察、独立确认与标准用量分别办理；倍率边界缺原值须先补证，不猜倍率或插值。"><a href="#energy-metering" aria-current={route==='energy-metering'?'page':undefined}>表计与读数</a></Hint><Hint text="核互斥计量边界、完整承接量、原份额和估值；反向金额不自动释放物量或退款。"><a href="#energy-allocation" aria-current={route==='energy-allocation'?'page':undefined}>能源分摊与估值</a></Hint><small>各工作区使用原件；实际占用另核</small></nav>}{parentRoute==='production'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="生产工作区"><Hint text="核真实执行、阶段、实际人员与占用；结束执行不自动清现实占用，也不等报工或耗料。"><a href="#production" aria-current={route==='production'?'page':undefined}>现场执行与占用</a></Hint><span>按真实发生另办 ·</span><Hint text="分别核实际产出、材料路线与工时；同设备事件跨人工/自动只登记一次。质量、工资、成本分别接力。"><a href="#reporting" aria-current={route==='reporting'?'page':undefined}>人工自动报工与纠正</a></Hint><Hint text="历史观察只归档；最后占用解除后还需重新确认整体现场。"><a href="#actual-observation" aria-current={route==='actual-observation'?'page':undefined}>现场观察与交接</a></Hint><DesignTool title="生产执行来源与更正覆盖"><p>当前来源；更正仅有限三模式，现代草稿转换仍待差异评审。</p></DesignTool></nav>}{parentRoute==='tooling'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="模具工作区"><Hint text="先定义模具与真实腔数，再分别核试模和技术资格；合格不代表已到位或可开机。"><a href="#tooling" aria-current={route==='tooling'?'page':undefined}>模具定义与技术验收</a></Hint><span>保管另办 ·</span><Hint text="筹备交接不动位置，实际发出仍在途，收到后才记受领；归还另走完整两腿。"><a href="#tooling-custody" aria-current={route==='tooling-custody'?'page':undefined}>借还、位置与实际交接</a></Hint><Hint text="维修申请、实际作业、同维修复验后恢复分别办理；记录寿命不补未知期初，费用依据不等付款，退役再评估只到待资格。"><a href="#tooling-lifecycle" aria-current={route==='tooling-lifecycle'?'page':undefined}>使用、维修与受控复用</a></Hint><small>独立业务数据；资格、位置、占用与寿命分别核对</small></nav>}{parentRoute==='warehouse'&&!chainTabsCovered&&<nav className="workspace-sections" aria-label="仓储工作区"><Hint text="实际到货、采购来源、数量确认、计价和质量分轴办理；暂收可有隔离库存。"><a href="#warehouse" aria-current={route==='warehouse'?'page':undefined}>暂收实收与计价</a></Hint><Hint text="按真实成员和原预约办理原子移位、领退与保管接力；受领不冒生产耗用。"><a href="#inventory" aria-current={route==='inventory'?'page':undefined}>库存作业与领退</a></Hint><Hint text="先固定盘点范围与基线，再记实际观察、独立复核和有据差额；计数提交不调账。"><a href="#stocktake" aria-current={route==='stocktake'?'page':undefined}>盘点与差额处理</a></Hint><Hint text="先编制并批准通知，再核实际拣配、原预约与质量来源办理分批出库；关闭余量不返库存，客户签收与结算另办。"><a href="#shipping" aria-current={route==='shipping'?'page':undefined}>发货通知与实际出库</a></Hint><Hint text="运输原件登记与责任采用分开；客户退回许可不等实际返仓，运费核定与费用采用不等付款。沿原分量、签署与原应用逐步接力。"><a href="#transport-delivery" aria-current={route==='transport-delivery'?'page':undefined}>运输、签收、退回与费用</a></Hint><small>各工作区使用独立业务数据，隔离库存不自动转可用</small></nav>}{route==='production-sources'&&<Suspense fallback={null}><EngineeringPublishedBasisInbox purpose="planning_basis"/></Suspense>}{route==='inspection-standards'&&<Suspense fallback={null}><EngineeringPublishedBasisInbox purpose="quality_standard"/></Suspense>}<Suspense fallback={<section className="surface workspace-loading" role="status">正在打开工作区，请稍候…</section>}>{route==='warehouse'&&!location.taskUnavailable?<ReceivingWorkspace taskKey={location.taskKey} navigationIntent={location.navigationIntent} navigationNotice={location.navigationNotice}/>:<DomainView taskKey={location.taskKey} planning={route==='planning'||route==='planning-legacy-preview'}/>}{journeyStuck[route]&&<JourneyReviewMount key={route} route={route}/>}{journeyDownstream[route]&&<JourneyDownstream item={journeyDownstream[route]}/>}</Suspense></> : <section className="other-workspace"><span className="eyebrow">跨岗接力预览 · 页面预览</span><h1>{currentNav.name}</h1><p>{currentNav.description}</p><div className="workspace-tools"><label><MagnifyingGlass size={19}/><input placeholder="按任务或资源查找" value={search} onChange={e=>setSearch(e.target.value)}/></label><a className="button primary" href="#planning">继续排程候选评审<ArrowRight size={18}/></a></div><section className="surface"><header className="section-heading"><h2>{route==='workbench'?'待我继续的任务':'本空间任务与接力'}</h2><span>按具体事情进入</span></header>{route==='workbench'?visibleTasks.map(task=><Hint key={task.id} className="work-hint" text={`${task.id}：查看固定依据、本次安排与当前未完条件。`}><button className="work-task" onClick={()=>open('task',task.id,task)}><CalendarBlank size={24}/><span><strong>{released?'交接':'核对'} {task.id} {released?'的现场未完条件':'的释放前提'}</strong><small>{task.process} · {task.quantity} kg · {task.resource}</small></span><span className="badge">{released?'待现场核实':'待重核'}</span><CaretRight size={18}/></button></Hint>):((route==='messages'?[[released?'候选 A 已登记，待现场核实':scenario==='unknown'?'原释放结果仍待核':'候选 A 尚未正式释放','生产计划',released?'安排已登记，待交现场核实；尚未开工':current.note]]:groupTasks[route])||[]).filter(row=>row.join('').includes(search)).map((row,i)=><Hint key={i} className="work-hint" text={`${row[0]}：查看责任、关联范围与接力前提。`}><button className="work-task" onClick={()=>open('handoff',row[0],{owner:row[1],text:row[2]})}><ClipboardText size={24}/><span><strong>{row[0]}</strong><small>{row[1]} · {row[2]}</small></span><CaretRight size={18}/></button></Hint>)}{((route==='workbench'&&!visibleTasks.length)||(route!=='workbench'&&!((route==='messages'?[[released?'候选 A 已登记，待现场核实':scenario==='unknown'?'原释放结果仍待核':'候选 A 尚未正式释放','生产计划',released?'安排已登记，待交现场核实；尚未开工':current.note]]:groupTasks[route])||[]).some(row=>row.join('').includes(search))))&&<div className="empty-state">没有符合条件的任务。<button className="link" onClick={()=>setSearch('')}>清除筛选</button></div>}</section></section>}
      <DesignTool title="交付范围与设计依据"><footer className="app-footer"><button onClick={()=>open(DomainView?'platformScope':'candidate',DomainView?'当前工作区与设计范围':'本页数据')}>{DomainView?'工作区范围':'本页范围'}</button><span>当前会话</span><button className="quiet-link" onClick={()=>open(DomainView?'platformScope':'source','设计依据与交互范围')}>设计依据</button></footer></DesignTool>
    </main>
    <Suspense fallback={null}><MesAssistantChat route={route}/></Suspense>
    <Drawer panel={panel} close={close}>
      {panel?.kind==='task'&&<><p className="drawer-lead">核对这项任务的固定依据与本次安排，再回到原候选继续。</p><dl className="facts"><dt>工序 / 产品</dt><dd>{panel.data.process} / {panel.data.product}</dd><dt>本次计划量</dt><dd>{panel.data.quantity} kg</dd><dt>资源与时段</dt><dd>{panel.data.resource} · 10月26日 {panel.data.start}—{panel.data.end}</dd><dt>固定工程依据</dt><dd>{panel.data.engineering}</dd><dt>物料来源</dt><dd>{panel.data.material}</dd><dt>当前责任</dt><dd>{panel.data.owner}</dd></dl><div className="inline-note"><Info size={20}/>{released?'这项安排已在本地登记，现场条件尚待核实；不代表已领料或已开工。':'这是仿真候选明细，不代表已领料或已开工。'}</div><button className="button primary wide" onClick={readyAction}>{released?'查看原结果与现场接力':'继续核对释放条件'}<ArrowRight size={18}/></button></>}
      {panel?.kind==='journey'&&<><p className="drawer-lead">本次目标：把有据候选准备为正式排程承诺，并交给现场核实。先知道全程，再逐步办理。</p>{journey.map((step,i)=><section className="journey-detail" key={step.name}><span className="step-circle">{i+1}</span><div><h3>{step.name}</h3><p><strong>谁负责：</strong>{step.who}</p><p><strong>先核什么：</strong>{step.preparation}</p><p><strong>完成证据：</strong>{step.result}</p><p className="subtle">{step.boundary}</p></div></section>)}</>}
      {panel?.kind==='step'&&<><div className="step-state">第 {panel.data.index+1} 步 · {panel.data.index===currentIndex?'本次所在步骤':'办理路线说明'}</div><h3>谁负责</h3><p>{panel.data.who}</p><h3>开始前核什么</h3><p>{panel.data.preparation}</p><h3>产生什么才算完成</h3><p>{panel.data.result}</p><div className="inline-note"><Info size={20}/>{panel.data.boundary}</div><button className="button wide" onClick={()=>open('journey','开始前，先看完整办理路线')}>查看完整办理路线</button></>}
      {panel?.kind==='input'&&<><p className="drawer-lead">本次采用的固定输入，与今天的当前条件分开查看。</p><dl className="facts"><dt>冻结时刻</dt><dd>{scenario==='incomplete'?'尚未形成完整冻结':'2026-10-25 10:20'}</dd><dt>安排窗口</dt><dd>2026-10-26 08:00—16:00</dd><dt>任务集合</dt><dd>3 项 · 1240 kg</dd><dt>资源范围</dt><dd>EQ-2026-01 / E02 / E03</dd><dt>当前采用</dt><dd>固定工程依据与本次排程政策</dd><dt>输入完整性</dt><dd>{scenario==='incomplete'?'材料来源不完整，不能作为完整输入继续':'本业务数据的输入已冻结'}</dd></dl><div className="inline-note"><Info size={20}/>冻结快照不永久授予当前执行权；正式释放前还要重新核对。</div><button className="button primary wide" onClick={readyAction}>返回本次条件核对</button></>}
      {(panel?.kind==='release'||panel?.kind==='check')&&<><p className="drawer-lead">当前核对只作用于本次候选。请逐项看依据与责任，缺项不能用“已读”代替。</p>{scenario!=='feasible'&&<div className="inline-note warning"><Warning size={22}/>{current.note}</div>}<div className="review-list">{(panel.kind==='check'?[panel.data]:checks).map(check=><section key={check.id}><h3>{check.title}<span>{check.owner}</span></h3><p>{check.evidence}</p><label className="review-option"><input type="checkbox" checked={!!done[check.id]} disabled={scenario!=='feasible'||released} onChange={e=>setDone(v=>({...v,[check.id]:e.target.checked}))}/><span>核对：本项当前依据已核实</span></label></section>)}</div><p className="subtle">勾选仅用于本地计划员查阅证据，不代替各责任岗的核验或必要复核。此处未连接真实批准或业务提交。</p>{panel.kind==='check'?<button className="button primary wide" onClick={()=>open('release','正式释放前的条件核对')}>查看全部条件与下一步</button>:<><button className="button primary wide" disabled={!complete||scenario!=='feasible'||released} onClick={()=>{setReleased(true);open('releaseResult','本次合成释放结果');setToast('合成排程结果已登记，未连接真实业务。');}}><CheckCircle size={20}/>{released?'已登记本次结果':'记录本案例预览结果'}</button>{!complete&&<p className="form-help">{scenario==='feasible'?'完成四项核对后才可继续；不会自动勾选。':'当前案例存在阻断，不能通过勾选继续。先按上方提示补齐来源或重准备，再形成新候选。'}</p>}</>}</>}
      {panel?.kind==='releaseResult'&&<><span className="success-heading"><CheckCircle size={32}/>本次合成排程已登记</span><p>本地登记了 3 项安排与资源预约。材料预留结果未产生，数量未知，不从任务数推算。没有连接真实业务。</p><dl className="facts"><dt>释放标识</dt><dd>REL-2026-1025A</dd><dt>任务安排</dt><dd>ASG-2026-101 / 102 / 103</dd><dt>资源预约</dt><dd>BKG-2026-101 / 102 / 103</dd><dt>材料预留</dt><dd>本原型未提供逐项结果，不代表已预留或数量为零</dd><dt>现场实际执行</dt><dd>尚未开始，需现场核实条件</dd><dt>实物领料</dt><dd>尚未登记，预留不是领料</dd><dt>下一责任</dt><dd>生产计划交现场负责人</dd></dl><a className="button primary wide" href="#production" onClick={close}>查看现场接力任务<ArrowRight size={18}/></a><button className="button wide" onClick={close}>返回原候选评审</button></>}
      {panel?.kind==='unknown'&&<><div className="inline-note warning"><Warning size={22}/>释放提交结果未知。只核对原尝试，不换键重新释放。</div><dl className="facts"><dt>原候选</dt><dd>CAND-2026-A</dd><dt>原尝试</dt><dd className="mono">RELEASE-UNKNOWN-2026-01</dd><dt>核对范围</dt><dd>原输入、原命令身份和原签收</dd></dl><button className="button primary wide" disabled={recovering} onClick={()=>{setRecovering(true);setTimeout(()=>{setRecovering(false);setRecoveryResult(true);},500);}}><MagnifyingGlass size={19}/>{recovering?'正在核对原尝试…':'查询原回执'}</button>{recoveryResult&&<div className="recovery-result" role="status"><strong>查询：仍未确认原结果</strong><p>保留原尝试，交有权负责人核查。未查到不代表可以重做。</p></div>}</>}
      {panel?.kind==='candidate'&&<><p className="drawer-lead">以下是互相独立的业务数据。切换用于比较界面，不改变原尝试的业务事实；未知案例始终保留原尝试标识。</p><div className="scenario-list">{scenarios.map(s=><button key={s.id} className={scenario===s.id?'selected':''} onClick={()=>changeScenario(s.id)}><span><strong>{s.label}</strong><small>{s.note}</small></span>{scenario===s.id?<CheckCircle size={22}/>:<Circle size={22}/>}</button>)}</div><button className="button wide" onClick={()=>{changeScenario('feasible');setToast('已切换到正常独立案例。');}}><ArrowCounterClockwise size={19}/>查看正常独立案例</button></>}
      {panel?.kind==='ai'&&<><p className="drawer-lead">在当前任务中解释依据，不代替批准与实际核对。</p><h3>为什么还不能直接执行？</h3><p>{scenario==='feasible'?(released?'本地已登记安排，但尚未核实现场开工条件。':'候选 A 在 10:20 冻结的输入下可行。来源、质量与现场实际条件之后可能变化，所以正式释放前仍要重核。'):current.note}</p><h3>本次说明范围</h3><ul><li>三项任务与固定工程依据。</li><li>候选资源、时段与材料来源。</li><li>本次办理路线与原方案的效力边界。</li></ul><div className="inline-note"><Info size={20}/>这里展示受权解释案例，未调用大模型；不生成批准、测量或开机指令。</div></>}
      {panel?.kind==='handoff'&&<><p className="drawer-lead">{panel.data.text}</p><dl className="facts"><dt>下一责任</dt><dd>{panel.data.owner}</dd><dt>对象范围</dt><dd>{route==='production'||route==='warehouse'||route==='messages'?'候选 A · CAND-2026-101—103':'本空间任务案例，尚未展开具体业务对象'}</dd>{released&&(route==='production'||route==='warehouse'||route==='messages')&&<><dt>原释放与安排</dt><dd>REL-2026-1025A；ASG-2026-101 / 102 / 103</dd><dt>资源预约</dt><dd>BKG-2026-101 / 102 / 103</dd><dt>尚未完成</dt><dd>现场实况、实际人员、质量用途、物料实际可用与开工条件待核；未领料、未开机</dd></>}<dt>交接前提</dt><dd>保原对象、当前版本与尚未完成事项</dd></dl><div className="inline-note"><Info size={20}/>接到提醒不代表该项业务已完成，需进入准确任务办理。</div><a className="button primary wide" href="#planning" onClick={close}>{route==='production'||route==='warehouse'||route==='messages'?'回到关联排程任务':'查看本轮代表排程案例'}</a></>}
      {panel?.kind==='settings'&&<><h3>导航显示</h3><p>仅保存界面偏好，不改变角色或业务权限。</p><button className="button wide" onClick={()=>setCollapsed(v=>!v)}><SidebarSimple size={21}/>{collapsed?'展开导航':'收拢导航'}</button><h3>当前工作范围</h3><p>一厂 / 当前页面工作范围。此处只调整导航显示，不切换办理身份或业务权限。</p></>}
      {panel?.kind==='platformScope'&&<><p>{location.taskKey?'当前是从原关闭恢复5支，到新安排和现场准备开始的同对象合成任务；各步按实际本地结果往下走。':'当前为'+currentNav.name+'的合成工作区，各页有自己的来源和覆盖说明。'}设计依据沿MEM-0518及准确516/517选择。</p><p>已接入订单、工程、计划、现场、质量、供应、仓储、财务、人事、设备、能源及文件等领域的部分代表任务。各工作区完整动作、分支、六端和跨域目标仍继续；已交待审稿不自动算已集成。当前责任视图不创建真实身份、权限或批准。</p><p>各工作区的案例切换仅作界面比较；本原型未连接正式MES、银行、设备或大模型。</p></>}
      {panel?.kind==='source'&&<><p>本页面为旭德智造MES独立视觉交互原型，采用图标窄栏与任务引导布局。真实业务尚未实现。</p><dl className="facts"><dt>当前业务设计</dt><dd>MEM-0518；准确选择516/517</dd><dt>对应工作区</dt><dd>PLN-02</dd><dt>冻结输入</dt><dd className="mono">AV458-efe40416049c06c80ce1</dd><dt>仿真</dt><dd className="mono">AV458-71eff72d09f3d2d23ba5</dd><dt>正式释放</dt><dd className="mono">AV458-375d1b0f10602da4a4fd</dd></dl><p className="subtle">当前交互覆盖菜单展开/收拢、任务下钻、办理路线、固定输入、条件核对、合成释放、阻断和未知原尝试恢复；不等全部产品端面已经完成。</p></>}
    </Drawer>
    {toast&&<div className="toast" role="status"><CheckCircle size={20}/>{toast}</div>}
  <BackToTop/>
  </div></DesignReviewProvider>;
}
