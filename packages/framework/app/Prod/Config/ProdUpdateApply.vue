<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { reactive, Teleport } from 'vue'
import {cache} from '@amix/tools'
import IndustryConstInfo from './IndustryConstInfo'
import FinanceConstInfo from './FinanceConstInfo'
import CreditIncConstInfo from './CreditIncConstInfo'
import ProductBrand from './ProductBrand.vue';
import ProductSupplier from './ProductSupplier.vue';
import RiskModelConfig from './RiskModelConfig.vue';
import ProdWkflConfig from './ProdWkflConfig.vue';
import TenantOrCredit from './TenantOrCredit.vue';
import ExhibitionTeam from './ExhibitionTeam.vue';
import ProdFileListConfig from './ProdFileListConfig.vue';
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps({
  id:String,
  param:Object,
  preId:String,
  readOnly:Boolean
})
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
const state = reactive({
  hasRoles: cache.getUser().roles.filter(item => ['R0506'].includes(item.code)).length,
  visible: false,
  mark: false,
  productId:props.param.projectId,
  flag:false,
  isEnabledSupplierBlacklist:'',
  isEntityLoaned:'',
  isEnabledRenterWhitelist:''
});
// 定义引用变量
const industryConstInfo=ref();
const productBrand = ref();
const productSupplier = ref();
const tenantOrCredit = ref();
const exhibitionTeam = ref();
const financeConstInfo=ref();
const creditIncConstInfo=ref();
const riskModelConfig = ref();
const prodWkflConfig = ref();
const prodFileListConfig = ref();

const parseUrl = () => {
  const hash = window.location.hash;
  let paramStr = '';
  let param = {};
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]));
    param = paramStr && JSON.parse(paramStr) || {};
  } catch (e) {
    console.log(langData.base.appframe.common.browserParmException, e);
  }
  _this.page_id = param.__id;
  return param.__id;
}
let pageId='';
try {
  pageId=parseUrl();
} catch (error) {
  console.log(error);
}

_this.flag = "noExist";
_this.preValue = undefined;

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  if(props.workflowType === 'ProdUpdateWorkflow') {
    getProductId();
  }else{
    state.flag = true
  }
  // 还款方式tips
  _this.voinfo.setItemLabelSuffix('repayMethod',
  <Tooltip title={'对应测算信息-利率表现形式、租金计期方式、租金计算方式、计息方式四个字段'} placement={'right'}>
          <Icon type='gy-question' style={{fontSize:'18px',marginLeft:'4px',color:'#C5C5C5'}} />
       </Tooltip>
    )
  _this.voinfo.setItemOnChange('applicationScenario', value => isCreditWkflChangeEvent(value));
  // 产品类型控件change事件
  _this.voinfo.setItemOnChange('productType', value => productTypeChangeEvent());
  // 标品类别控件change事件
  _this.voinfo.setItemOnChange('standardProductType', value => stdTypeChangeEvent());

  // 产品类型选择'标准产品'时，'标品类别'才显示，默认不显示
  _this.voinfo.setItemVisible('standardProductType',false);
  _this.voinfo.setItemRequired('standardProductType', false);
  // 产品类型选择'专案产品'时，'关联细分行业类产品'才显示，默认不显示
  _this.voinfo.setItemVisible('relatedSubIndProductName',false);
  _this.voinfo.setItemRequired('relatedSubIndProductName', false);
  // 产品类型=专案或标准产品&标品类别=细分行业类产品时，'关联通用类产品'才显示，默认不显示
  _this.voinfo.setItemVisible('relatedCommonProductName',false);
  //_this.voinfo.setItemRequired('relatedCommonProductName', false);
  // 页面初始化
  productTypeChangeEvent();
  stdTypeChangeEvent();
  // 产品状态
  let productStatus = _this.voinfo.getValue('productStatus');
  if (productStatus === 'EXPIRED') {
    // 产品失效日
    _this.voinfo.setItemVisible('expireDate',true);
    // 下线说明
    _this.voinfo.setItemVisible('offlineRemarks',true);
  } else if ( (productStatus === 'ACTIVE')) {
    // 上线说明
    _this.voinfo.setItemVisible('onlineRemarks',true);
  }
//关联通用类产品、关联细分行业类产品
  // _this.voinfo.setItemSuffix('relatedCommonProductName', () => {
  //   return (
  //     <DataTablePicker
  //       //selectionType="multiple"
  //       //contextPath={'cust'}
  //       dataFormId="product-RelatedComProdChooseList"
  //       params={{productId: props.param.projectId }}
  //       pageSize={10}
  //       title = '请选择关联通用类产品'
  //       onOk={(e, row) => {
  //         row && _this.voinfo.setData({
  //           //productName: row.productName,
  //           //brandCreditIncCustIds: row.id,
  //           relatedCommonProduct:row.id,
  //           relatedCommonProductName:row.productName
  //         });
  //       }}
  //     />
  //   );
  // }); 

  // _this.voinfo.setItemSuffix('relatedSubIndProductName', () => {
  //   return (
  //     <DataTablePicker
  //       dataFormId="product-RelatedSubIndProdChooseList"
  //       params={{productId: props.param.projectId }}
  //       pageSize={10}
  //       title = '请选择关联细分行业类产品'
  //       onOk={(e, row) => {
  //         row && _this.voinfo.setData({
  //           relatedSubIndProduct:row.id,
  //           relatedSubIndProductName:row.productName
  //         });
  //       }}
  //     />
  //   );
  // }); 
  
  // 变更原因
  _this.voinfo.setItemVisible('changeReason',true);
  _this.voinfo.setItemRequired('changeReason', true);

  // 不可变更的内容：产品编号、产品应用场景、产品类型、标品类别、关联通用类产品、关联细分行业类产品
  _this.voinfo.setValueReadonly('applicationScenario',true);
  _this.voinfo.setValueReadonly('productType',true);
  _this.voinfo.setValueReadonly('standardProductType',true);
  _this.voinfo.setValueReadonly('relatedCommonProductName',true);
  _this.voinfo.setValueReadonly('relatedSubIndProductName',true);
  if (state.hasRoles > 0){
    _this.voinfo.setValueReadonly('changeReason',false);
    _this.voinfo.setValueReadonly('auditLicense',false);
    _this.voinfo.setValueReadonly('productName',true);
    _this.voinfo.setValueReadonly('bizType',true);
    _this.voinfo.setValueReadonly('bizLicense',true);
    _this.voinfo.setValueReadonly('commerceLicense',true);
    _this.voinfo.setValueReadonly('productDescribe',true);
    _this.voinfo.setValueReadonly('onlineRemarks',true);
  }
}

const dataReady = (voinfo) =>{
  _this.voinfo = voinfo;
  state.isEnabledSupplierBlacklist=_this.voinfo.getValue('isEnabledSupplierBlacklist');
  state.isEntityLoaned=_this.voinfo.getValue('isEntityLoaned');
  state.isEnabledRenterWhitelist=_this.voinfo.getValue('isEnabledRenterWhitelist');
}

// 产品类型change事件
const productTypeChangeEvent = () =>{
  // 产品类型
  let prdType = _this.voinfo.getValue('productType');
  // 标品类别显示条件 【产品类型=标准产品】
  if(prdType === 'STD') {
    _this.voinfo.setItemVisible('standardProductType',true)
    _this.voinfo.setItemRequired('standardProductType', true);
  } else {
    // 清空
    _this.voinfo.setValue('standardProductType', null);
    _this.voinfo.setItemRequired('standardProductType', false);
    _this.voinfo.setItemVisible('standardProductType',false)
  }
  // 细分类显示条件 【产品类型=专案】
  if(prdType === 'SPEC') {
    _this.voinfo.setItemVisible('relatedSubIndProductName',true)
    //_this.voinfo.setItemRequired('relatedSubIndProductName', true);
  } else {
    // 清空
    _this.voinfo.setValue('relatedSubIndProductName', null);
    _this.voinfo.setItemVisible('relatedSubIndProductName',false)
    //_this.voinfo.setItemRequired('relatedSubIndProductName', false);
  }
  
}

// 标品类别change事件
const stdTypeChangeEvent = () =>{
  // 产品类型
  let prdType = _this.voinfo.getValue('productType');
  // 标品类别
  let stdType = _this.voinfo.getValue('standardProductType');
  // 通用类 显示条件 【产品类型=专案 或（产品类型=标准产品 & 标品类别=细分行业类产品）】
  if(prdType === 'SPEC' || (prdType === 'STD' && stdType === 'SUB_IND')) {
    _this.voinfo.setItemVisible('relatedCommonProductName',true)
    //_this.voinfo.setItemRequired('relatedCommonProductName', true);
  } else {
    // 清空
    _this.voinfo.setValue('relatedCommonProductName', null);
    _this.voinfo.setItemVisible('relatedCommonProductName',false)
    //_this.voinfo.setItemRequired('relatedCommonProductName', false);
  }
}

// 流程配置
const isCreditWkflChangeEvent = (value) =>{
  prodWkflConfig.value.creditWkflChange(value);
}

const render = () => {
  const dom = document.getElementById(`${pageId}-treeDetail`);
  return<div>
  <DetailInfo
      dataFormId="product-productInfo"
      params={{
        id:props.param.projectId
      }}
      reading={props.readOnly}
      formReady={formReady}
      dataReady={dataReady}
      saveMessageEnable={false}
      labelWidth={"100px"}
  />

  {state.flag &&<IndustryConstInfo
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={industryConstInfo}/>}
 
  {state.flag &&  <ProductBrand
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={productBrand}/>}
   {state.flag && <ProductSupplier
    id= {state.productId} isEnabledSupplierBlacklist={state.isEnabledSupplierBlacklist}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={productSupplier}/>}
  {state.flag && <TenantOrCredit
    id= {state.productId} isEntityLoaned={state.isEntityLoaned} isEnabledRenterWhitelist={state.isEnabledRenterWhitelist}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={tenantOrCredit}/>}
  {state.flag && <ExhibitionTeam
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={exhibitionTeam}/>} 
  {state.flag &&<FinanceConstInfo 
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={financeConstInfo}/>}
  {state.flag &&<CreditIncConstInfo
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={creditIncConstInfo}/>}
  {state.flag &&<RiskModelConfig
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={riskModelConfig}/>}
  {state.flag &&<ProdWkflConfig
    id= {state.productId}
    applicationScenario={_this.voinfo.getValue('applicationScenario')}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={prodWkflConfig}/>}
  {state.flag &&<ProdFileListConfig
    id= {state.productId}
    readOnly={state.hasRoles > 0 ? true : props.readOnly}
    ref={prodFileListConfig}/>}
  <CommonDocListItemList
      objectId={props.param.id}
      objectType={"ProdUpdateWorkflow"}
      hideHistory={true}
      readOnly={state.hasRoles > 0 ? true : props.param.readOnly}
  />

  </div>
}
// 暂存
const tempSaveInfo = () => {
  // 是否启用供应商黑灰名单
  _this.voinfo.setValue('isEnabledSupplierBlacklist',productSupplier.value.state.blacklist);
  // 是否承租人\授信主体有过投放
  _this.voinfo.setValue('isEntityLoaned',tenantOrCredit.value.state.isEntityLoaned);
  // 是否启用承租人白名单 (一期暂时不做)
  _this.voinfo.setValue('isEnabledRenterWhitelist',tenantOrCredit.value.state.whitelist);

  nextTick(()=>{
    _this.voinfo.saveWithoutValidate((err, values) => {
      if(err){
        _this.$Message.error('保存失败')
      }else{
        Promise.all([
            // 行业-暂存
            industryConstInfo.value.tempSaveIndustryConst(values),
            // 品牌准入-暂存
            productBrand.value.tempSave(values),
            // 融资约束-暂存
            financeConstInfo.value.tempSaveFinanceConst(values),
            // 供应商-暂存
            productSupplier.value.tempSave(values),
            // 增信约束-暂存
            creditIncConstInfo.value.tempSaveCreditIncConstInfo(values),
            //承租人\授信主体区域-暂存
            tenantOrCredit.value.tempSave(values),
            //团队
            exhibitionTeam.value.tempSave(values),
            // 风险模型配置
            riskModelConfig.value.tempSaveRiskModelConfig(values),
            // 流程配置
            prodWkflConfig.value.tempSaveProdWkflConfig(values),
            // 资料清单配置
            prodFileListConfig.value.tempSave(values)
            ]).then(res=>{
              _this.$Message.success('保存成功')
              // _this.$flexTabs.close(props.param.__id);
              // _this.$flexTabs.refresh(props.preId);
            }).catch(e=>{
              _this.$Message.error('保存失败')
            })
          }
    });
  })
}

const getProductId = () => {
  _this.voinfo.saveWithoutValidate((err, values) => {
    state.productId = values.id;
    _this.voinfo.setValue('id',state.productId);
    state.flag = true;
  }).catch(e=>{
      _this.$Message.error('页面初始化失败')
  })
}

// 保存
// const currentPageSaveInfo = () => {
//   return _this.voinfo.saveData()
// }
// 保存
const saveInfo = (successCallBack) => {
  // 是否启用供应商黑灰名单
  _this.voinfo.setValue('isEnabledSupplierBlacklist',productSupplier.value.state.blacklist);
  // 是否承租人\授信主体有过投放
  _this.voinfo.setValue('isEntityLoaned',tenantOrCredit.value.state.isEntityLoaned);
  // 是否启用承租人白名单 (一期暂时不做)
  _this.voinfo.setValue('isEnabledRenterWhitelist',tenantOrCredit.value.state.whitelist);

  nextTick(()=>{
    _this.voinfo.saveData((err, values) => {
        if(err) {
          _this.$Message.error('保存失败')
        } else {
          Promise.all([
             // 行业
             industryConstInfo.value.saveIndustryConst(values),
             // 品牌准入
             productBrand.value.save(values),
             // 融资约束
             financeConstInfo.value.saveFinanceConst(values),
             // 供应商
             productSupplier.value.save(values),
             // 增信约束
             creditIncConstInfo.value.saveCreditIncConstInfo(values),
             //承租人\授信主体区域-暂存
             tenantOrCredit.value.save(values),
             //团队
             exhibitionTeam.value.tempSave(values),
             // 流程配置
             prodWkflConfig.value.saveProdWkflConfig(values),
             // 风险模型配置
             riskModelConfig.value.tempSaveRiskModelConfig(values),
            // 资料清单配置
            prodFileListConfig.value.save(values)
            ]).then(res=>{
              _this.$Message.success('保存成功')
              // 回调
              if(typeof (successCallBack)=='function'){
                  successCallBack()
              }
            }).catch(e=>{
              _this.$Message.error('保存失败')
            })
        }
    });
  })
}

// 提交
// const submitFlow = () => {
//   // 保存
//   saveInfo(() => {
//      // 提交申请流程
//     // _this.voinfo.invoke('commitFlow',{
//     //   //flowType:props.flowType,
//     //   productId:props.param.projectId
//     // })
//   }).then((value) => {
//       _this.$Message.success('提交成功');
//       _this.$flexTabs.close(props.param.__id);
//       //_this.$flexTabs.refresh();
//     }).catch(err => {
//       _this.$Message.error(err.message)
//     });
// }

const getVoInfo = () => {
  return _this.voinfo
}

defineExpose({
  getVoInfo,
  flag: _this.flag,
  saveInfo,
  tempSaveInfo
  //submitFlow
})
</script>
<style lang='less'>

</style>
