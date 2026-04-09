<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { DetailInfo } from '@amix/components';
import LeaseList from './LeaseList.vue';
import CommercialConditionInfo from './CommericalConditionInfoPages/CommercialConditionInfo.vue';
import SupplierSpecialEvent from './SupplierSpecialEvent.vue';
import { nextTick } from 'vue';
import LimitDetailInfo from "../../../../../Cust/Supplier/Limit/LimitDetailInfo.vue";
import { useAppStore } from '@/stores/app'
const store = useAppStore()

const {proxy} = getCurrentInstance()
const _this = proxy
const activeTabId = store.activeTabId

let insThis = {}

const props = defineProps(["param", "reading","supplier","getSubRegionComponent","refreshWeightedIncomeIndicators"])
insThis.projManageId  = props.param.projManageId 
insThis.pushProjAmt  = props.param.pushProjAmt 
insThis.bizType  = props.param.bizType
insThis.supId  = props.param.supId
insThis.supplierRating  = props.param.supplierRating
insThis.bizDirectionBig  = props.param.bizDirectionBig

const state = reactive({
    readOnly:props.reading,
    custId:null,
    showEvent:false,
    custName:null,
    dataInit:false
})
onUnmounted(()=>{

})
const dataReady = (voInfo)=>{
  state.custId = insThis.voInfo.getValue('custId');
  state.custName = insThis.voInfo.getValue('custName');
  let specialEvent = insThis.voInfo.getValue('specialEvent');
  if('Y'==specialEvent){
    state.showEvent=true;
  }
  state.dataInit = true
  insThis.voInfo.setItemTemplate('supplierAccessCode', (text, record, i) => {
    return <a onClick={() => toDetail(record)}>{text}</a>;
  })
}

const toDetail = (record) => {
  _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessDetail', {
    suppAccessId: insThis.voInfo.getValue('suppAccessId'),
    readOnly: true
  });
}

const viewLimitDetail = () => {
  _this.$openModal(<LimitDetailInfo contextPath={'cust'} suppId={insThis.voInfo.getValue('custId')}  shared={insThis.voInfo.getValue('custId')}/>, {
    defaultButton: true,
    title: '额度明细',
    getContainer: () => document.getElementById(activeTabId),
    onOk: (modal, component, btn) => {
      modal.close();
    }
  })
}

const refreshSupplier = () => {
  _this.$rest.post(`/pre/projCredit/sup/updateSupplier/${insThis.voInfo.getValue('custId')}/${insThis.voInfo.getValue('projId')}`, {}, null, 'pre').then(res => {
    insThis.voInfo.refresh();
    _this.$Message.success('刷新成功！');
  }).catch(error => {
    _this.$Message.error(error.message || '刷新失败');
  })
}

const formReady = (voInfo)=>{
  insThis.voInfo = voInfo;
  if(!state.readOnly){
    insThis.voInfo.setItemSuffix('cooperationFrameworkIdName', () => {
      return (
        <DataTablePicker
          dataFormId="credit-PickSupSign"
          pageSize={10}
          openAdSearch={true}
          title = '请选择供应商合作协议'
          formReady={(voList)=>{
            voList.addTemplate([
              <div style="font-weight: bold; color:red;margin-right: 20px;">请录入搜索条件，搜索后展示所查询的供应商合作协议信息！</div>
              ]);
          }}
          onOk={(e, row) => {
            _this.$openLoading()
            {/* row && insThis.voInfo.setData({
              cooperationFrameworkId: row.collabNo,
            }); */}

            let signCustId = row.suppId;//供应商合作编号 客户ID
            let signGuaranteeType = row.guaranteeType;//提供担保类型
            let signCollabNo = row.collabNo;//供应商合作编号
            let signType = row.signType;//签约方式
            let projId = insThis.voInfo.getValue('projId');//关联项目id
            let supDetailId = insThis.voInfo.getValue('id');//供应商详情ID
            let supDetailCustId = insThis.voInfo.getValue('custId');//供应商详情客户id
            _this.$rest.post(`/pre/projCredit/sup/updateCoop`, { 
              signCustId: signCustId ,
              signGuaranteeType: signGuaranteeType ,
              signCollabNo: signCollabNo ,
              signType:signType,
              projId: projId ,
              supDetailId: supDetailId ,
              supDetailCustId: supDetailCustId ,
            }).then((r)=>{
              nextTick(()=>{
                insThis.voInfo.refresh();
                props.param.refreshGuarList();
                _this.$closeLoading()
              })
              
            }).catch((e)=>{
              _this.$closeLoading()
              _this.$Message.error(e.message||'保存失败');
            });
            
          }}
        />
      );
    }); 
    insThis.voInfo.setItemBottomTip('cooperationFrameworkIdName','若需供应商回购、保证金担保，请选择对应的供应商框架协议!')
    insThis.voInfo.setItemText('cooperationFrameworkIdName',()=>{
      return (<a style={{height:'31px',display:'flex',alignItems:'center'}} onClick={clearSign}>{'清除'}</a>)
    })
  }

  insThis.voInfo.setItemTemplate("custName",(text, record, index) => {
      return (
        <A onClick={()=>{
            _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
              id :state.custId,
              readOnly:true
          })  
        }}>{text}</A> 
      )
    })
}
const pushBizDirectionBig = (value) => {
  insThis.leaseList?.pushBizDirectionBig(value)
}
const pushBizType = (value) => {
  insThis.leaseList?.pushBizType(value)
  insThis.commerCialInfo?.pushBizType(value)
}

const clearSign = ()=>{
  _this.$openLoading()
  // insThis.voInfo.setValue('cooperationFrameworkId',null);
  let signCustId = null;//供应商合作编号 客户ID
  let signGuaranteeType = null;//提供担保类型
  let signCollabNo = null;//供应商合作编号
  let signType = null;//签约方式
  let projId = insThis.voInfo.getValue('projId');//关联项目id
  let supDetailId = insThis.voInfo.getValue('id');//供应商详情ID
  let supDetailCustId = insThis.voInfo.getValue('custId');//供应商详情客户id
  _this.$rest.post(`/pre/projCredit/sup/updateCoop`, { 
    signCustId: signCustId ,
    signGuaranteeType: signGuaranteeType ,
    signCollabNo: signCollabNo ,
    projId: projId ,
    signType:signType,
    supDetailId: supDetailId ,
    supDetailCustId: supDetailCustId ,
  }).then((r)=>{
    nextTick(()=>{
      insThis.voInfo.refresh();
      props.param.refreshGuarList();
      _this.$closeLoading()
    })
  }).catch((e)=>{
    _this.$closeLoading()
    _this.$Message.error(e.message||'保存失败');
  });
}

const getSave = () => {
  let result = [];
  result.push(new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      insThis.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      reject(e)
    })
  }));
  let commercial = insThis.commerCialInfo.getSave();
  result.push(commercial);
  return result;
}
const beforeSubmit = () => {




  let result = [];
  // result.push(new Promise((resovle,reject)=>{
  //   Promise.all([insThis.voInfo.saveData()]).then(r=>{
  //     insThis.voInfo.refresh({},null,false);
  //     resovle()
  //   }).catch(e=>{
  //     reject(e)
  //   })
  // }));
  let commercial = insThis.commerCialInfo.beforeSubmit();
  result.push(commercial);
  // result.push(insThis.voInfo.saveData());


  return new Promise((resovle,reject)=>{
    Promise.all(result).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const refreshCalculateInfo= (bizDirectionSmall,bizType) =>{
  insThis.commerCialInfo.refreshCalculateInfo(bizDirectionSmall,bizType)
}
const changeVatInvoiceCopyAmt=()=>{
  insThis.commerCialInfo.changeVatInvoiceCopyAmt()
}

const autoRefreshPayment = (value) => {
    insThis.commerCialInfo?.autoRefreshPayment(value);
}

const render=()=>{
return (
    <div>
      <Fieldset legend={'供应商基本信息'}>
        <div style={{justifyContent: 'flex-end', alignItems: 'center',display:'flex'}}>
          <Button onClick={viewLimitDetail} type='thirdly' icon={'gy-opportunity'}>{'查看动态明细'}</Button>
          {
            ["manageCreditFlow1001", "manageCreditFlow2001", "manageCreditFlow3001"].contains(props.param?.workflowTask?.taskDefKey) &&
              <Button onClick={refreshSupplier} type='thirdly' icon={'gy-refresh-2svg'}>{'刷新供应商信息'}</Button>
          }

        </div>
        <DetailInfo
            ref={instance => insThis.supBaseInfo = instance}
            dataFormId="credit-SupplierInfo"
            reading={state.readOnly}
            formReady={formReady}
            dataReady={dataReady}
            saveMessageEnable={false}
            selectionType="multiple"
            contextPath={'pre'}
            params={{ id: insThis.supId, bizType: props.param.bizType,
              taskDefKey:props.param?.workflowTask?.taskDefKey}}
        />
      </Fieldset>

      {state.showEvent && <Fieldset legend={'供应商特殊事项'}>
        <SupplierSpecialEvent
            ref={instance => insThis.specialEvent = instance}
            param={{supId: state.custId}}/>
      </Fieldset>}

      {state.dataInit ? <Fieldset legend={'租赁物信息'}>
        <LeaseList
            ref={instance => insThis.leaseList = instance}
            reading={state.readOnly}
            leaseListReady = {props.param.leaseListReady}
            changeVatInvoiceCopyAmt={changeVatInvoiceCopyAmt}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              relationType:'sup',
              relationId:insThis.supId,
              supplierRating:insThis.supplierRating,
              supCustId:state.custId,
              supCustName:state.custName,
              lesseeId: props.param.lesseeId,
              bizDirectionBig: props.param.bizDirectionBig,
              bizType : props.param.bizType,}}/>
        </Fieldset>:''}
        <Fieldset legend={'商务条件'} >
          <CommercialConditionInfo 
          ref={instance => insThis.commerCialInfo = instance}
          reading={state.readOnly}
          getSubRegionComponent={props.getSubRegionComponent}
          refreshWeightedIncomeIndicators = {props.refreshWeightedIncomeIndicators}
          param = {{
            ...props.param,
            projManageId : props.param.projManageId,
            bizType : props.param.bizType,
            relationType:'sup',
            relationId:insThis.supId,
            saveBaseInfo:props.param.saveBaseInfo,
            refreshBaseInfo:props.param.refreshBaseInfo,
            pushProjRisk:props.param.pushProjRisk,
            pushProjAmt:props.param.pushProjAmt}}/>
        </Fieldset>

      </div>
)
}
defineExpose({
  // 暴露方法供父组件调用
  getSave,
  beforeSubmit,
  pushBizDirectionBig,
  pushBizType,
  refreshCalculateInfo,
  autoRefreshPayment
})
</script>
<style lang='less'>

</style>
