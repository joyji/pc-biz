<template>
  <component :is='_renderWeightedIncomeIndicatorsList'></component>
</template>

<script lang="jsx" setup>
import {Button, AutoTooltip, Tooltip} from "@amix/components"

import {onBeforeMount, onUnmounted} from "vue";
import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy
const props = defineProps(["param","reading"])
let insThis = {}
insThis.projManageId  = props.param.projManageId ||  props.projManageId

const state = reactive({
  dataType:'',
  viewType:'proj',
  isLoading:false,
})

const initDataType = async () => {
  const roles = cache.getUser().roles;
  if (roles.filter(item => ["R0109", "R0101", "R0107", "R0508", "R0507", "R0506", "R0505"].includes(item.code)).length > 0) {
    state.dataType = 'manager-district-region-department';
  } else if (roles.filter(item => ["R0105"].includes(item.code)).length > 0) {
    state.dataType = 'manager-district-region';
  } else if (roles.filter(item => ["R0202"].includes(item.code)).length > 0) {
    state.dataType = 'manager-district';
  } else {
    //调接口判断是否有权限
    await _this.$rest.get('/pre/weightedIncomeIndicators/isWeightedIncomeIndicatorsShowData/' + props.param.projManageId + '/change')
        .then(res => {
          if (res.data) {
            state.dataType = 'manager';
          }
        })
        .catch(error => {
          // 处理异常
          console.log('ProjCreditMainPage error:' + error)
        })
  }
}
onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})
onBeforeMount(() => {
  initDataType();
  if(!props.reading && ["ManageCreditModify1001", "ManageCreditModify2001", "ManageCreditModify3001"].contains(props.param?.workflowTask?.taskDefKey)){
    _this.$rest.get(`/weightedIncomeIndicators/getWeighted/${insThis.projManageId}/change`, {}, undefined, 'after').catch(error => {
      // 处理异常
      _this.$Message.error('更新收益指标加权信息发生错误:' + error.message)
      console.log('更新收益指标加权信息发生错误:' + error);
    })
  }
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
});

const formReady = (voList) => {
  insThis.voList = voList
}
const headerCell_xirrWeighted = () => { 
  return <th class="ant-table-cell"><span>加权XIRR%</span>
          <Tooltip
              title={<div>1、加权XIRR=∑(生息资产额*期限*XIRR)/∑(生息资产额*期限)；<br/>2、考虑本项目加权XIRR=本项目XIRR与已起租或起保项目的XIRR加权；<br/>3、不考虑本项目加权XIRR，已起租/起保项目的XIRR加权；</div>}>
            <Icon type='gy-question' style={{marginTop: '8px', marginLeft: '2px', color: '#C5C5C5'}}/>
        </Tooltip></th>
}
const headerCell_xirrDiffWeighted = () =>{
  return <th class="ant-table-cell"><span>加权息差%（XIRR）</span>
          <Tooltip
              title={<div>1、加权息差（XIRR）=∑(生息资产额*期限*息差)/∑(生息资产额*期限)；<br/>2、考虑本项目加权息差（XIRR）=本项目加权息差（XIRR）与已起租或起保项目的息差（XIRR）加权；<br/>3、不考虑本项目加权息差（XIRR），已起租或起保项目的息差（XIRR）加权；</div>}>
            <Icon type='gy-question' style={{marginTop: '8px', marginLeft: '2px', color: '#C5C5C5'}}/>
        </Tooltip></th>
}
const headerCell_termMonthWeighted = () =>{
  return <th class="ant-table-cell"><span>加权期限（月）</span>
          <Tooltip
              title={<div>1、加权期限（月）=∑(生息资产额*期限)/∑(生息资产额)；<br/>2、考虑本项目加权期限（月）=本项目期限（月）与已起租/起保项目的期限（月）加权；<br/>3、不考虑本项目加权期限（月），已起租/起保项目的期限（月）加权；</div>}>
            <Icon type='gy-question' style={{marginTop: '8px', marginLeft: '2px', color: '#C5C5C5'}}/>
        </Tooltip></th>
}

const headerCell_xirrGrossWeighted = () =>{
  return <th class="ant-table-cell"><span>加权全周期毛利%（XIRR）</span>
          <Tooltip
              title={<div>1、加权全周期毛利（XIRR）=∑全周期毛利（XIRR）；<br/>2、考虑本项目加权全周期毛利（XIRR）=本项目加权全周期毛利（XIRR）与已起租或起保项目的全周期毛利（XIRR）加权；<br/>3、不考虑本项目加权全周期毛利（XIRR），已起租或起保项目的全周期毛利（XIRR）加权；</div>}>
            <Icon type='gy-question' style={{marginTop: '8px', marginLeft: '2px', color: '#C5C5C5'}}/>
        </Tooltip></th>
}
 
const headerCell_interestAssetAmountWeighted = () =>{
  return <th class="ant-table-cell"><span>加权生息资产额</span>
          <Tooltip
              title={<div>1、加权投放生息资产额=∑生息资产额；<br/>2、考虑本项目加权投放生息资产额=本项目加权投放生息资产额与已起租或起保项目的投放生息资产额加权；<br/>3、不考虑本项目加权投放生息资产额，已起租或起保项目的投放生息资产额；</div>}>
            <Icon type='gy-question' style={{marginTop: '8px', marginLeft: '2px', color: '#C5C5C5'}}/>
        </Tooltip></th>
}


const dataReady = (voList) => {
  insThis.voList = voList
}

const refreshWeightedIncomeIndicators = () => {
  insThis.voList?.refresh();
}

const changeViewType = (viewType) => {
  if(state.isLoading) return ;
  state.isLoading=true;
  if(!props.reading && ["ManageCreditModify1001", "ManageCreditModify2001", "ManageCreditModify3001"].contains(props.param?.workflowTask?.taskDefKey)){
    _this.$rest.get(`/weightedIncomeIndicators/getWeighted/${insThis.projManageId}/change`, {}, undefined, 'after').then(res => {
      state.viewType = viewType;// 改变参数时，dataTable会执行自动刷新
      nextTick(()=>{
        state.isLoading=false;
      })
    }).catch(error => {
      // 处理异常
      _this.$Message.error('更新收益指标加权信息发生错误:' + error.message)
      console.log('更新收益指标加权信息发生错误:' + error);
      state.isLoading=false;
    })
  } else {
    state.viewType = viewType;// 改变参数时，dataTable会执行自动刷新
    nextTick(()=>{
      state.isLoading=false;
    })
  }
}

const _renderWeightedIncomeIndicatorsList = () => {
  return (<>
        <div className="pnlWeightedIncomeIndicatorsBtnsBox">
          <div className="pnlInfo">指标说明：0敞口项目不纳入加权XIRR、加权息差不纳入加权指标测算<br/>
            计算说明：项目变更时，若本项目为部分投放，【不考虑本项目的指标不含已投放金额】，以看板和手工台账为准。
          </div>
          <div className="pnlWeightedIncomeIndicatorsBtns">
            <AutoTooltip title={<div>项目维度-考虑本项目：计算除总部外本项目与所有审批通过项目的各项指标加权；<br/>项目维度-不考虑本项目：计算除总部外所有审批通过项目的各项指标加权；
            </div>}>
              <Button onclick={() => changeViewType('proj')} type={state.viewType == 'proj' ? 'primary' : null}
                      style={{marginRight: '10px'}}>审批维度</Button>
            </AutoTooltip>
            <AutoTooltip title={
              <div>合同维度-考虑本项目：计算除总部外本项目与所有已起租/已起保合同的各项指标加权； <br/> 合同维度-不考虑本项目：计算除总部外所有已起租/已起保合同的各项指标加权；
              </div>}>
              <Button onclick={() => changeViewType('contract')} type={state.viewType == 'contract' ? 'primary' : null}
                      style={{marginRight: '20px'}}>起租维度</Button>
            </AutoTooltip>
          </div>
        </div>
        {state.dataType && <DataTable
            dataFormId="credit-CopyWeightedIncomeIndicators"
            formReady={formReady}
            dataReady={dataReady}
            contextPath={'pre'}
            params={{
              dataType: state.dataType,
              projManageId: props.param.projManageId,
              taskDefKey: props.param?.workflowTask?.taskDefKey,
              viewtype: state.viewType
            }}
            saveMessageEnable={false}
            style={{margin: '10px 0 10px'}}
            resizable={false}
            scroll={{y: 700}}
            showPagination={false}
            headerCell={{
              "xirrWeighted": headerCell_xirrWeighted,
              "xirrDiffWeighted": headerCell_xirrDiffWeighted,
              "termMonthWeighted": headerCell_termMonthWeighted,
              "xirrGrossWeighted": headerCell_xirrGrossWeighted,
              "interestAssetAmountWeighted": headerCell_interestAssetAmountWeighted
            }}
        />
        }
      </>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  refreshWeightedIncomeIndicators
})
</script>
<style lang='less'>
.pnlWeightedIncomeIndicatorsBtnsBox {
  display: flex;
  .pnlInfo{
    color: red;
    width: calc(100% - 300px);
    padding-left: 16px;
  }
  .pnlWeightedIncomeIndicatorsBtns {
    width: 300px;
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }
}
</style>
