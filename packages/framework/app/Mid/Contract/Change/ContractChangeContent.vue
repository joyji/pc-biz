<template>
  <component :is='_renderdetail'></component>
</template>
<script lang="jsx" setup>
import ContractChangeApplyInfo from "./ContractChangeApplyInfo.vue";
import ChangeBaseInfo from "../Issue/Business/ContractBaseInfo.vue"
import ChangeOriginalSalesInfo from "../Issue/Business/OriginalSalesContractInfo.vue";
import ChangeLessorBaseInfo from "../Issue/Business/LessorBaseInfo.vue";
import ChangeLeaseeBaseInfo from "../Issue/Business/LeaseeBaseInfo.vue";
import ChangeSupplierBaseInfo from "../Issue/Business/SupplierBaseInfo.vue";
import ChangeBillingSettingInfo from "../Issue/Business/ContractBillingSettingInfo.vue";
import ChangeBillingSettingList from "../Issue/Business/ContractBillingSettingList.vue";
import ChangeFollowInfo from "../Issue/Business/ContractFollowInfo.vue";
import ChangeCreditBaseInfo from "../Issue/Credit/BaseInfo.vue"
import ChangeLeaseList from "../Issue/Credit/LeaseList.vue";
import ChangeCalculateInfo from "../Issue/Credit/CommericalConditionInfoPages/CalculateInfo.vue";
import ChangePaymentList from "../Issue/Credit/CommericalConditionInfoPages/PaymentInfo.vue";
import ChangeReceiptPaymentList from "../Issue/Credit/CommericalConditionInfoPages/ReceiptPaymentInfo.vue";
import ChangeFundRentPlanList from "../Issue/Credit/CommericalConditionInfoPages/FundRentPlan.vue";
import ChangeProfitInfo from "../Issue/Credit/CommericalConditionInfoPages/ProfitInfo.vue";
import ChangeGuarenteeList from "../Issue/Credit/GuarenteeInformationInfo.vue";
import ChangeCollateralList from "../Issue/Credit/Collateral.vue";
import { nextTick } from "vue";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param","readOnly"])

let insThis = {}
const state = reactive({
  baseInfoDataReady:undefined,
  show:false,
  loading:true,
  changeBaseInfoReady:false,
})
const initStatus = () => {
  insThis.changeBaseInfoCompareId = Math.uuid()
  insThis.changeOriginalSalesInfoCompareId = Math.uuid()
  insThis.changeLessorBaseInfoCompareId = Math.uuid()
  insThis.changeLeaseeBaseInfoCompareId = Math.uuid()
  insThis.changeSupplierBaseInfoCompareId = Math.uuid()
  insThis.changeBillingSettingInfoCompareId = Math.uuid()
  insThis.changeBillingSettingListCompareId = Math.uuid()
  insThis.changeCreditBaseInfoCompareId = Math.uuid()
  insThis.changeFollowInfoCompareId = Math.uuid()
  insThis.changeLeaseListCompareId = Math.uuid()
  insThis.changeCalculateInfoCompareId = Math.uuid()
  insThis.changePaymentListCompareId = Math.uuid()
  insThis.changePaymentInfoCompareId = Math.uuid()
  insThis.changeReceiptPaymentListCompareId = Math.uuid()
  insThis.changeFundRentPlanListCompareId = Math.uuid()
  insThis.changeProfitInfoCompareId = Math.uuid()
  insThis.changeGuarenteeListCompareId = Math.uuid()
  insThis.changeCollateralListCompareId = Math.uuid()
  state.changeBaseInfoReady = false;
  state.changeOriginalSalesInfoReady = false;
  state.changeLessorBaseInfoReady = false
  state.changeLeaseeBaseInfoReady = false;
  state.changeSupplierBaseInfoReady = false;
  state.changeBillingSettingInfoReady = false;
  state.changeBillingSettingListReady = false;
  state.changeCreditBaseInfoReady = false;
  state.changeLeaseListReady = false;
  state.changeCalculateInfoReady = false;
  state.changePaymentListReady = false;
  state.changePaymentInfoReady = false
  state.changeFundRentPlanListReady = false;
  state.changeReceiptPaymentListReady = false;
  state.changeProfitInfoReady = false
  state.changeGuarenteeListReady = false;
  state.changeCollateralListReady = false;
  state.changeFollowInfoReady = false
}
initStatus()
const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const refresh = async () => {
  state.loading = true;
  let res = await _this.$rest.post('/contractChange/queryChangeContent', { contractApplyId: props.param.contractApplyId, originalContractApplyId: props.param.originalContractApplyId }, undefined, "mid")
  if (res.code === '00000000') {
    initStatus()

    let showfiledSetList = res.data
    //基本信息
    state.showChangeBaseInfo = showfiledSetList.includes('ChangeBaseInfo')
    //原始购销合同信息
    state.showChangeOriginalSalesInfo =showfiledSetList.includes('ChangeOriginalSalesInfo')
    //出租方基本信息(甲方)
    state.showChangeLessorBaseInfo = showfiledSetList.includes('ChangeLessorBaseInfo')
    //承租方基本信息(乙方)
    state.showChangeLeaseeBaseInfo = showfiledSetList.includes('ChangeLeaseeBaseInfo')
    //供应商信息
    state.showChangeSupplierBaseInfo =showfiledSetList.includes('ChangeSupplierBaseInfo')
    //开票信息
    state.showChangeBillingSettingInfo = showfiledSetList.includes('ChangeBillingSettingInfo')
    state.showChangeBillingSettingList = showfiledSetList.includes('ChangeBillingSettingList')
    //跟踪信息
    state.showChangeFollowInfo = showfiledSetList.includes('ChangeFollowInfo')
    //基本信息
    state.showChangeCreditBaseInfo = showfiledSetList.includes('ChangeCreditBaseInfo')
    //租赁物信息
    state.showChangeLeaseList = showfiledSetList.includes('ChangeLeaseList')
    //测算信息
    state.showChangeCalculateInfo = showfiledSetList.includes('ChangeCalculateInfo')
    //投放信息
    state.showChangePaymentList = showfiledSetList.includes('ChangePaymentList')
    //收付信息
    state.showChangeReceiptPaymentList = showfiledSetList.includes('ChangeReceiptPaymentList')
    //租金计划
    state.showChangeFundRentPlanList = showfiledSetList.includes('ChangeFundRentPlanList')
    //收益指标
    state.showChangeProfitInfo = showfiledSetList.includes('ChangeProfitInfo')
    //担保信息
    state.showChangeGuarenteeList = showfiledSetList.includes('ChangeGuarenteeList')
    //抵质押物信息
    state.showChangeCollateralList = showfiledSetList.includes('ChangeCollateralList')


  }
  state.loading = false
}





onMounted(async()=>{
 let res=await _this.$rest.post('/contractChange/queryChangeContent',{contractApplyId:props.param.contractApplyId, originalContractApplyId:props.param.originalContractApplyId},undefined,"mid")
  if(res.code==='00000000'){
    let showfiledSetList= res.data
    //基本信息
    state.showChangeBaseInfo = showfiledSetList.includes('ChangeBaseInfo')
    //原始购销合同信息
    state.showChangeOriginalSalesInfo =showfiledSetList.includes('ChangeOriginalSalesInfo')
    //出租方基本信息(甲方)
    state.showChangeLessorBaseInfo = showfiledSetList.includes('ChangeLessorBaseInfo')
    //承租方基本信息(乙方)
    state.showChangeLeaseeBaseInfo = showfiledSetList.includes('ChangeLeaseeBaseInfo')
    //供应商信息
    state.showChangeSupplierBaseInfo =showfiledSetList.includes('ChangeSupplierBaseInfo')
    //开票信息
    state.showChangeBillingSettingInfo = showfiledSetList.includes('ChangeBillingSettingInfo')
    state.showChangeBillingSettingList = showfiledSetList.includes('ChangeBillingSettingList')
    //跟踪信息
    state.showChangeFollowInfo = showfiledSetList.includes('ChangeFollowInfo')
    //基本信息
    state.showChangeCreditBaseInfo = showfiledSetList.includes('ChangeCreditBaseInfo')
    //租赁物信息
    state.showChangeLeaseList = showfiledSetList.includes('ChangeLeaseList')
    //测算信息
    state.showChangeCalculateInfo = showfiledSetList.includes('ChangeCalculateInfo')
    //投放信息
    state.showChangePaymentList = showfiledSetList.includes('ChangePaymentList')
    //收付信息
    state.showChangeReceiptPaymentList = showfiledSetList.includes('ChangeReceiptPaymentList')
    //租金计划
    state.showChangeFundRentPlanList = showfiledSetList.includes('ChangeFundRentPlanList')
    //收益指标
    state.showChangeProfitInfo = showfiledSetList.includes('ChangeProfitInfo')
    //担保信息
    state.showChangeGuarenteeList = showfiledSetList.includes('ChangeGuarenteeList')
    //抵质押物信息
    state.showChangeCollateralList = showfiledSetList.includes('ChangeCollateralList')


  }
  state.loading = false
})


const _renderdetail = () => {
  if (state.loading) {
    return null;
  }
  return (<div>
    <div>
      <Fieldset legend="变更信息" lazy={false}>
        <ContractChangeApplyInfo
          ref={instance => insThis.contractChangeApplyInfo = instance}
          contractApplyId={props.param.contractApplyId}
          readOnly={true}
          showDetail={true}
        />
      </Fieldset>
      {state.showChangeBaseInfo && <Fieldset legend="基本信息" lazy={false}>
        <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前
            </div>
            <ChangeBaseInfo
              ref={instance => insThis.changeBaseInfo = instance}
              contractApplyId={props.param.originalContractApplyId}
              readOnly={true}
              compareL={true}
              compareId={insThis.changeBaseInfoCompareId}
              ready={() => { state.changeBaseInfoReady = true }}
            />
          </Col>
          <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            {state.changeBaseInfoReady && <ChangeBaseInfo
              ref={instance => insThis.changeBaseInfoAfter = instance}
              contractApplyId={props.param.contractApplyId}
              readOnly={true}
              compareR={true}
              compareId={insThis.changeBaseInfoCompareId}
              showDiff={true}
            />}
          </Col>
        </Row>
      </Fieldset>}
      {state.showChangeOriginalSalesInfo && <Fieldset legend="原始购销合同信息" lazy={false}>
        <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前
            </div>
            <ChangeOriginalSalesInfo
              ref={instance => insThis.changeOriginalSalesInfo = instance}
              contractApplyId={props.param.originalContractApplyId}
              readOnly={true}
              compareL={true}
              compareId={insThis.changeOriginalSalesInfoCompareId}
              ready={() => state.changeOriginalSalesInfoReady = true}
            />
          </Col>
          <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            {state.changeOriginalSalesInfoReady && <ChangeOriginalSalesInfo
              ref={instance => insThis.changeOriginalSalesInfoAfter = instance}
              contractApplyId={props.param.contractApplyId}
              readOnly={true}
              compareR={true}
              compareId={insThis.changeOriginalSalesInfoCompareId}
              showDiff={true}
            />}
          </Col>
        </Row>
      </Fieldset>}
      {(state.showChangeLessorBaseInfo || state.showChangeLeaseeBaseInfo || state.showChangeSupplierBaseInfo) && <Fieldset legend="合同各方" lazy={false}>
        {state.showChangeLessorBaseInfo && <Fieldset legend="出租方基本信息(甲方)">
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前
              </div>
              <ChangeLessorBaseInfo
                ref={instance => insThis.changeLessorBaseInfo = instance}
                contractApplyId={props.param.originalContractApplyId}
                readOnly={true}
                compareL={true}
                compareId={insThis.changeLessorBaseInfoCompareId}
                compare={true}
                ready={() => state.changeLessorBaseInfoReady = true}
              />
            </Col>
            <Col span={12} class={'colRight'}>
              <div className="ro-diff-title">变更后</div>
              {state.changeLessorBaseInfoReady &&
                <ChangeLessorBaseInfo
                  ref={instance => insThis.changeLessorBaseInfoAfter = instance}
                  contractApplyId={props.param.contractApplyId}
                  readOnly={true}
                  compareR={true}
                  compareId={insThis.changeLessorBaseInfoCompareId}
                  showDiff={true}
                  compare={true}
                />}
            </Col>
          </Row>
        </Fieldset>}
        {state.showChangeLeaseeBaseInfo && <Fieldset legend="承租方基本信息(乙方)">
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前
              </div>
              <ChangeLeaseeBaseInfo
                ref={instance => insThis.changeLeaseeBaseInfo = instance}
                contractApplyId={props.param.originalContractApplyId}
                readOnly={true}
                compareL={true}
                compareId={insThis.changeLeaseeBaseInfoCompareId}
                ready={() => state.changeLeaseeBaseInfoReady = true}
              />
            </Col>
            <Col span={12} class={'colRight'}>
              <div className="ro-diff-title">变更后</div>
              {state.changeLeaseeBaseInfoReady && <ChangeLeaseeBaseInfo
                ref={instance => insThis.changeLeaseeBaseInfoAfter = instance}
                contractApplyId={props.param.contractApplyId}
                readOnly={true}
                compareR={true}
                compareId={insThis.changeLeaseeBaseInfoCompareId}
                showDiff={true}
              />
              }
            </Col>
          </Row>
        </Fieldset>}
        {state.showChangeSupplierBaseInfo ? <Fieldset legend="供应商信息" lazy={false}>
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前
              </div>
              <ChangeSupplierBaseInfo
                ref={instance => insThis.changeSupplierBaseInfo = instance}
                contractApplyId={props.param.originalContractApplyId}
                readOnly={true}
                compareL={true}
                compareId={insThis.changeSupplierBaseInfoCompareId}
                ready={() => state.changeSupplierBaseInfoReady = true}
              />
            </Col>
            <Col span={12} class={'colRight'}>
              <div className="ro-diff-title">变更后</div>
              {state.changeSupplierBaseInfoReady && <ChangeSupplierBaseInfo
                ref={instance => insThis.changeSupplierBaseInfoAfter = instance}
                contractApplyId={props.param.contractApplyId}
                readOnly={true}
                compareR={true}
                compareId={insThis.changeSupplierBaseInfoCompareId}
                showDiff={true}
              />}
            </Col>
          </Row>
        </Fieldset> : ''}
      </Fieldset>}
      {(state.showChangeBillingSettingInfo || state.showChangeBillingSettingList) && <Fieldset legend="开票信息" lazy={false}>
        <Fieldset legend="变更前">
          {state.showChangeBillingSettingInfo && <ChangeBillingSettingInfo
            ref={instance => insThis.changeBillingSettingInfo = instance}
            contractApplyId={props.param.originalContractApplyId}
            readOnly={true}
            compareL={true}
            compareId={insThis.changeBillingSettingInfoCompareId}
            ready={() => state.changeBillingSettingInfoReady = true}
          />}
          {state.showChangeBillingSettingList && <ChangeBillingSettingList
            ref={instance => insThis.changeBillingSettingList = instance}
            contractApplyId={props.param.originalContractApplyId}
            readOnly={true}
            compareL={true}
            compareId={insThis.changeBillingSettingListCompareId}
            isCompare={true}
            ready={() => state.changeBillingSettingListReady = true}

          />}
        </Fieldset>
        <Fieldset legend="变更后">
          {state.changeBillingSettingInfoReady && <ChangeBillingSettingInfo
            ref={instance => insThis.changeBillingSettingInfoAfter = instance}
            contractApplyId={props.param.contractApplyId}
            originalContractApplyId={props.param.originalContractApplyId}
            readOnly={true}
            compareR={true}
            compareId={insThis.changeBillingSettingInfoCompareId}
            showDiff={true}

          />}
          {state.changeBillingSettingListReady && <ChangeBillingSettingList
            ref={instance => insThis.changeBillingSettingListAfter = instance}
            contractApplyId={props.param.contractApplyId}
            originalContractApplyId={props.param.originalContractApplyId}
            isChange={true}
            readOnly={true}
            compareR={true}
            compareId={insThis.changeBillingSettingListCompareId}
            showDiff={true}
            isCompare={true}
          />
          }
        </Fieldset>
      </Fieldset>}
      {state.showChangeFollowInfo && <Fieldset legend="跟踪信息">
        <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前
            </div>
            <ChangeFollowInfo
                ref={instance => insThis.changeFollowInfo = instance}
                contractApplyId={props.param.originalContractApplyId}
                readOnly={true}
                compareL={true}
                compareId={insThis.changeFollowInfoCompareId}
                reading={true}
                ready={() => state.changeFollowInfoReady = true}
            />
          </Col>
          <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            {state.changeFollowInfoReady && <ChangeFollowInfo
                ref={instance => insThis.changeFollowInfoAfter = instance}
                contractApplyId={props.param.contractApplyId}
                readOnly={true}
                compareR={true}
                compareId={insThis.changeFollowInfoCompareId}
                showDiff={true}
                compare={true}
                reading={true}
            />}
          </Col>
        </Row>
      </Fieldset>}
      {state.showChangeCreditBaseInfo && <Fieldset legend="基本信息" lazy={false}>
        <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前
            </div>
            <ChangeCreditBaseInfo
              ref={instance => insThis.changeCreditBaseInfo = instance}
              contractApplyId={props.param.originalContractApplyId}
              param={{ projManageId: props.param.projManageId, contractApplyId: props.param.originalContractApplyId }}
              readOnly={true}
              compareL={true}
              compare={true}
              compareId={insThis.changeCreditBaseInfoCompareId}
              reading={true}
              ready={() => state.changeCreditBaseInfoReady = true}
            />
          </Col>
          <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            {state.changeCreditBaseInfoReady && <ChangeCreditBaseInfo
              ref={instance => insThis.changeCreditBaseInfoAfter = instance}
              param={{

                projManageId: props.param.projManageId,
                contractApplyId: props.param.contractApplyId
              }}
              originalContractApplyId={props.param.originalContractApplyId}
              readOnly={true}
              compareR={true}
              compareId={insThis.changeCreditBaseInfoCompareId}
              showDiff={true}
              compare={true}
              reading={true}
            />}
          </Col>
        </Row>
      </Fieldset>}
      {state.showChangeLeaseList && <Fieldset legend="租赁物信息" lazy={false}>
        <div>
          <Fieldset legend="变更前">
            <ChangeLeaseList
              ref={instance => insThis.changeLeaseList = instance}
              param={{
                ...props.param,
                projManageId: props.param.projManageId,
                contractApplyId: props.param.originalContractApplyId
              }}
              reading={true}
              compareL={true}
              compareId={insThis.changeLeaseListCompareId}
              showOptions={false}
              isCompare={true}
              enableHightLight={false}
              ready={() => state.changeLeaseListReady = true}
            />
          </Fieldset>
          <Fieldset legend="变更后">
            {state.changeLeaseListReady && <ChangeLeaseList
              ref={instance => insThis.changeLeaseListAfter = instance}
              param={{
                ...props.param,
                projManageId: props.param.projManageId,
                contractApplyId: props.param.contractApplyId
              }}
              originalContractApplyId={props.param.originalContractApplyId}
              isChange={true}
              reading={true}
              compareR={true}
              compareId={insThis.changeLeaseListCompareId}
              showDiff={true}
              enableHightLight={false}
              showOptions={false}
              isCompare={true}
            />}
          </Fieldset>
        </div>
      </Fieldset>}
      {(state.showChangeCalculateInfo || state.showChangePaymentList || state.showChangeReceiptPaymentList || state.showChangeFundRentPlanList) && <Fieldset legend="商务条件" lazy={false}>
        {state.showChangeCalculateInfo && <Fieldset legend="测算信息">
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前
              </div>
              <ChangeCalculateInfo
                ref={instance => insThis.changeCalculateInfo = instance}
                originalContractApplyId={props.param.originalContractApplyId}
                param={{ ...props.param }}
                reading={true}
                compareL={true}
                compareId={insThis.changeCalculateInfoCompareId}
                ready={() => state.changeCalculateInfoReady = true}
              />
            </Col>
            <Col span={12} class={'colRight'}>
              <div className="ro-diff-title">变更后</div>
              {state.changeCalculateInfoReady && <ChangeCalculateInfo
                ref={instance => insThis.changeCalculateInfoAfter = instance}
                contractApplyId={props.param.contractApplyId}
                param={{ ...props.param }}
                reading={true}
                compareR={true}
                compareId={insThis.changeCalculateInfoCompareId}
                showDiff={true}
              />}
            </Col>
          </Row>
        </Fieldset>}
        {state.showChangePaymentList && <Fieldset legend="投放信息" lazy={false}>
          <Fieldset legend="变更前">
            <ChangePaymentList
              ref={instance => insThis.changePaymentList = instance}
              contractId={props.param.contractId}
              contractApplyId={props.param.originalContractApplyId}
              param={{ ...props.param }}
              reading={true}
              compareL={true}
              compareInfoId={insThis.changePaymentInfoCompareId}
              compareListId={insThis.changePaymentListCompareId}
              isCompare={true}
              changePaymentListReady={() => state.changePaymentListReady = true}
              changePaymentInfoReady={() => state.changePaymentInfoReady = true}

            />

          </Fieldset>
          <Fieldset legend="变更后">
            {state.changePaymentListReady && state.changePaymentInfoReady && <ChangePaymentList
              ref={instance => insThis.changePaymentListAfter = instance}
              contractApplyId={props.param.contractApplyId}
              originalContractApplyId={props.param.originalContractApplyId}
              param={{ ...props.param }}
              contractId={props.param.contractId}
              isChange={true}
              reading={true}
              compareR={true}
              compareInfoId={insThis.changePaymentInfoCompareId}
              compareListId={insThis.changePaymentListCompareId}
              showDiff={true}
              isCompare={true}
            />}
          </Fieldset>
        </Fieldset>}
        {state.showChangeReceiptPaymentList &&
          <Fieldset legend="收付信息" lazy={false}>
            <Fieldset legend="变更前">
              <ChangeReceiptPaymentList
                ref={instance => insThis.changeReceiptPaymentList = instance}
                contractId={props.param.contractId}
                contractApplyId={props.param.originalContractApplyId}
                param={{ ...props.param }}
                reading={true}
                compareL={true}
                compareId={insThis.changeReceiptPaymentListCompareId}
                isCompare={true}
                ready={() => state.changeReceiptPaymentListReady = true}
              />
            </Fieldset>
            <Fieldset legend="变更后">
              {state.changeReceiptPaymentListReady && <ChangeReceiptPaymentList
                ref={instance => insThis.changeReceiptPaymentListAfter = instance}
                contractApplyId={props.param.contractApplyId}
                originalContractApplyId={props.param.originalContractApplyId}
                contractId={props.param.contractId}
                param={{ ...props.param }}
                isChange={true}
                reading={true}
                compareR={true}
                compareId={insThis.changeReceiptPaymentListCompareId}
                showDiff={true}
                isCompare={true}
              />}
            </Fieldset>
          </Fieldset>
        }
        {state.showChangeFundRentPlanList &&
          <Fieldset legend="租金计划" lazy={false}>
            <Fieldset legend="变更前">
              <ChangeFundRentPlanList
                ref={instance => insThis.changeFundRentPlanList = instance}
                contractId={props.param.contractId}
                contractApplyId={props.param.originalContractApplyId}
                param={{ ...props.param }}
                readOnly={true}
                compareL={true}
                compareId={insThis.changeFundRentPlanListCompareId}
                ready={() => state.changeFundRentPlanListReady = true}
              />
            </Fieldset>
            <Fieldset legend="变更后">
              {state.changeFundRentPlanListReady && <ChangeFundRentPlanList
                ref={instance => insThis.changeFundRentPlanListAfter = instance}
                param={{ ...props.param }}
                contractApplyId={props.param.contractApplyId}
                originalContractApplyId={props.param.originalContractApplyId}
                contractId={props.param.contractId}
                isChange={true}
                readOnly={true}
                compareR={true}
                compareId={insThis.changeFundRentPlanListCompareId}
                showDiff={true}
              />}
            </Fieldset>
          </Fieldset>
        }
      </Fieldset>}
      {state.showChangeProfitInfo && <Fieldset legend="收益指标">
        <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前
            </div>
            <ChangeProfitInfo
              ref={instance => insThis.changeProfitInfo = instance}
              originalContractApplyId={props.param.originalContractApplyId}
              param={{ ...props.param }}
              reading={true}
              compareL={true}
              compareId={insThis.changeProfitInfoCompareId}
              ready={() => state.changeProfitInfoReady = true}
            />
          </Col>
          <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            {state.changeProfitInfoReady && <ChangeProfitInfo
              ref={instance => insThis.changeProfitInfoAfter = instance}
              contractApplyId={props.param.contractApplyId}
              param={{ ...props.param }}
              reading={true}
              compareR={true}
              compareId={insThis.changeProfitInfoCompareId}
              showDiff={true}
            />}
          </Col>
        </Row>
      </Fieldset>}
      {state.showChangeGuarenteeList && <Fieldset legend="担保信息" lazy={false}>
        <Fieldset legend="变更前">
          <ChangeGuarenteeList
            ref={instance => insThis.changeGuarenteeList = instance}
            param={{ ...props.param }}
            contractApplyId={props.param.originalContractApplyId}
            reading={true}
            compareL={true}
            compareId={insThis.changeGuarenteeListCompareId}
            isCompare={true}
            ready={() => state.changeGuarenteeListReady = true}
          />
        </Fieldset>
        <Fieldset legend="变更后">
          {state.changeGuarenteeListReady && <ChangeGuarenteeList
            ref={instance => insThis.changeGuarenteeListAfter = instance}
            param={{ ...props.param }}
            contractApplyId={props.param.contractApplyId}
            originalContractApplyId={props.param.originalContractApplyId}
            isChange={true}
            reading={true}
            compareR={true}
            compareId={insThis.changeGuarenteeListCompareId}
            showDiff={true}
            isCompare={true}
          />}
        </Fieldset>
      </Fieldset>}
      {state.showChangeCollateralList && <Fieldset legend="抵质押物信息" lazy={false}>
        <Fieldset legend="变更前">
          <ChangeCollateralList
            ref={instance => insThis.changeCollateralList = instance}
            param={{ ...props.param }}
            contractApplyId={props.param.originalContractApplyId}
            reading={true}
            compareL={true}
            compareId={insThis.changeCollateralListCompareId}
            isCompare={true}
            ready={() => state.changeCollateralListReady = true}
          />
        </Fieldset>
        <Fieldset legend="变更后" lazy={false}>
          {state.changeCollateralListReady && <ChangeCollateralList
            ref={instance => insThis.changeCollateralListAfter = instance}
            param={{ ...props.param }}
            contractApplyId={props.param.contractApplyId}
            originalContractApplyId={props.param.originalContractApplyId}
            isChange={true}
            reading={true}
            compareR={true}
            compareId={insThis.changeCollateralListCompareId}
            showDiff={true}
            isCompare={true}
          />}
        </Fieldset>
      </Fieldset>}
    </div>
  </div>)
}
defineExpose({
  refresh
})
</script>

<style lang="less">

</style>
