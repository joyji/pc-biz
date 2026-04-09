<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { DetailInfo } from '@amix/components';
import LeaseList from './LeaseList.vue';
import CommercialConditionInfo from './CommericalConditionInfoPages/CommercialConditionInfo.vue';
import SupplierSpecialEvent from './SupplierSpecialEvent.vue';
import { nextTick } from 'vue';


const {proxy} = getCurrentInstance()
const _this = proxy

const props = defineProps(["param", "reading","supplier","getSubRegionComponent","refreshWeightedIncomeIndicators"])
_this.projManageId  = props.param.projManageId 
_this.pushProjAmt  = props.param.pushProjAmt 
_this.bizType  = props.param.bizType
_this.supId  = props.param.supId
_this.supplierRating  = props.param.supplierRating
_this.bizDirectionBig  = props.param.bizDirectionBig

const state = reactive({
    readOnly:props.reading,
    custId:null,
    showEvent:false,
    custName:null,
    dataInit:false
})

const dataReady = (voInfo)=>{
  state.custId = _this.voInfo.getValue('custId');
  state.custName = _this.voInfo.getValue('custName');
  let specialEvent = _this.voInfo.getValue('specialEvent');
  if('Y'==specialEvent){
    state.showEvent=true;
  }
  state.dataInit = true;

  _this.voInfo.setItemTemplate('supplierAccessCode', (text, record, i) => {
    return <a onClick={() => toDetail(record)}>{text}</a>;
  })
}

const autoRefreshPayment = (value) => {
  _this.commerCialInfo?.autoRefreshPayment(value);
}

const toDetail = (record) => {
  _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessDetail', {
    suppAccessId: _this.voInfo.getValue('suppAccessId'),
    readOnly: true
  });
}

const refreshSupplier = () => {
  _this.$rest.post(`/pre/projCredit/sup/updateSupplier/${_this.voInfo.getValue('custId')}/${_this.voInfo.getValue('projId')}`, {}, null, 'pre').then(res => {
    _this.voInfo.refresh()
    _this.$Message.success('刷新成功！');
  }).catch(error => {
    _this.$Message.error(error.message || '刷新失败');
  })
}

const formReady = (voInfo)=>{
  _this.voInfo = voInfo;
  if(!state.readOnly){
    _this.voInfo.setItemSuffix('cooperationFrameworkIdName', () => {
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
            {/* row && _this.voInfo.setData({
              cooperationFrameworkId: row.collabNo,
            }); */}

            let signCustId = row.suppId;//供应商合作编号 客户ID
            let signGuaranteeType = row.guaranteeType;//提供担保类型
            let signCollabNo = row.collabNo;//供应商合作编号
            let signType = row.signType;//签约方式
            let projId = _this.voInfo.getValue('projId');//关联项目id
            let supDetailId = _this.voInfo.getValue('id');//供应商详情ID
            let supDetailCustId = _this.voInfo.getValue('custId');//供应商详情客户id
            _this.$rest.post(`/pre/projCredit/copySup/updateCoop`, { 
              signCustId: signCustId ,
              signGuaranteeType: signGuaranteeType ,
              signCollabNo: signCollabNo ,
              projId: projId ,
              signType:signType,
              supDetailId: supDetailId ,
              supDetailCustId: supDetailCustId ,
            }).then((r)=>{
              nextTick(()=>{
                _this.voInfo.refresh();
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
    _this.voInfo.setItemBottomTip('cooperationFrameworkIdName','若需供应商回购、保证金担保，请选择对应的供应商框架协议!')
    _this.voInfo.setItemText('cooperationFrameworkIdName',()=>{
      return (<><Button onClick={clearSign}>{'清除'}</Button> </>)
    })
  }
  _this.voInfo.setItemTemplate("custName",(text, record, index) => {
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
  _this.leaseList?.pushBizDirectionBig(value)
}
const pushBizType = (value) => {
  _this.leaseList?.pushBizType(value)
  _this.commerCialInfo?.pushBizType(value)
}

const clearSign = ()=>{
  _this.$openLoading()
  // _this.voInfo.setValue('cooperationFrameworkId',null);
  let signCustId = null;//供应商合作编号 客户ID
  let signGuaranteeType = null;//提供担保类型
  let signCollabNo = null;//供应商合作编号
  let signType = null;//签约方式
  let projId = _this.voInfo.getValue('projId');//关联项目id
  let supDetailId = _this.voInfo.getValue('id');//供应商详情ID
  let supDetailCustId = _this.voInfo.getValue('custId');//供应商详情客户id
  _this.$rest.post(`/pre/projCredit/copySup/updateCoop`, { 
    signCustId: signCustId ,
    signGuaranteeType: signGuaranteeType ,
    signCollabNo: signCollabNo ,
    projId: projId ,
    signType:signType,
    supDetailId: supDetailId ,
    supDetailCustId: supDetailCustId ,
  }).then((r)=>{
    nextTick(()=>{
      _this.voInfo.refresh();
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
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      _this.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      reject(e)
    })
  }));
  let commercial = _this.commerCialInfo.getSave();
  result.push(commercial);
  return result;
}
const beforeSubmit = async () => {
  let result = [];
  result.push(new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveData()]).then(r=>{
      _this.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      reject(e)
    })
  }));
  let commercial = _this.commerCialInfo.beforeSubmit();
  result=[...result,commercial];
  
  return new Promise((resovle,reject)=>{
    Promise.all(result).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const refreshCalculateInfo= (bizDirectionSmall,bizType) =>{
  _this.commerCialInfo.refreshCalculateInfo(bizDirectionSmall,bizType)
}
const changeVatInvoiceCopyAmt=()=>{
  _this.commerCialInfo.changeVatInvoiceCopyAmt()
}
const render=()=>{
return (
    <div>
        <Fieldset legend={'供应商基本信息'} >
          {
              ["ManageCreditModify1001", "ManageCreditModify2001", "ManageCreditModify3001"].contains(props.param?.workflowTask?.taskDefKey) &&
              props.param.changeContent !== 'Y' &&
              <div style={{justifyContent: 'flex-end', alignItems: 'center', display: 'flex'}}>
                <Button onClick={refreshSupplier} type='thirdly' icon={'gy-refresh-2svg'}>{'刷新供应商信息'}</Button>
              </div>
          }
        <DetailInfo 
            ref={instance => _this.supBaseInfo = instance}
            dataFormId="credit-CopySupplierInfo"
            reading={state.readOnly}
            saveMessageEnable={false}
            formReady={formReady}
            dataReady={dataReady}
            selectionType="multiple"
            params = {{id : _this.supId,bizType : props.param.bizType}}
            contextPath={'pre'}
        />
        </Fieldset>

        {state.showEvent&&<Fieldset legend={'供应商特殊事项'} >
          <SupplierSpecialEvent 
            ref={instance => _this.specialEvent = instance}
            param = {{ supId :state.custId }}/>
        </Fieldset>}

        {state.dataInit?<Fieldset legend={'租赁物信息'} >
            <LeaseList 
            ref={instance => _this.leaseList = instance}
            reading={state.readOnly}
            leaseListReady = {props.param.leaseListReady}
            changeVatInvoiceCopyAmt={changeVatInvoiceCopyAmt}
            param = {{ projManageId : props.param.projManageId, 
              relationType:'sup',
              relationId:_this.supId,
              supCustId:state.custId,
              supCustName:state.custName,
              lesseeId:props.param.lesseeId,
              supplierRating:_this.supplierRating,
              bizDirectionBig: props.param.bizDirectionBig,
              bizType : props.param.bizType,}}/>
        </Fieldset>:''}
        <Fieldset legend={'商务条件'} >
          <CommercialConditionInfo 
          ref={instance => _this.commerCialInfo = instance}
          reading={state.readOnly}
          getSubRegionComponent={props.getSubRegionComponent}
          refreshWeightedIncomeIndicators = {props.refreshWeightedIncomeIndicators}
          param = {{ projManageId : props.param.projManageId,
            bizType : props.param.bizType,
            relationType:'sup',
            relationId:_this.supId,
            saveBaseInfo:props.param.saveBaseInfo,
            pushProjRisk:props.param.pushProjRisk,
            refreshBaseInfo:props.param.refreshBaseInfo,
            bizDirectionBig:props.param.bizDirectionBig,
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
  autoRefreshPayment,

})
</script>
<style lang='less'>

</style>
