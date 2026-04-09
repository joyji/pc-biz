<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { reactive, readonly, Teleport } from 'vue'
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
  readOnly:Boolean,
  workflowTypeOrigin:String
})
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
const state = reactive({
  visible: false,
  mark: false,
  productId:props.id,
  flag:false,
  isEnabledSupplierBlacklist:'',
  isEntityLoaned:'',
  isEnabledRenterWhitelist:'',
  hasLoadBaseInfo:false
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
  if(props.workflowTypeOrigin === 'ProdOnlineWorkflow') {
    // 异步执行
    getProductId(productInfoInit);
  } else {
    state.flag = true
    productInfoInit();
  }
  
}

const dataReady = (voinfo) =>{
  _this.voinfo = voinfo;
  state.isEnabledSupplierBlacklist=_this.voinfo.getValue('isEnabledSupplierBlacklist');
  state.isEntityLoaned=_this.voinfo.getValue('isEntityLoaned');
  state.isEnabledRenterWhitelist=_this.voinfo.getValue('isEnabledRenterWhitelist');
}

const iconClick=()=>{
  if(props.readOnly){
    return false;
  }
  return true;
}

// 页面初始化
const productInfoInit = () => {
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
  } else if (productStatus === 'ACTIVE') {
    // 上线说明
    _this.voinfo.setItemVisible('onlineRemarks',true);
  }
  if(!props.readOnly){
      _this.voinfo.setItemSuffix('relatedCommonProductName', () => {
      return (
        <DataTablePicker
          //selectionType="multiple"
          //contextPath={'cust'}
          dataFormId="product-RelatedComProdChooseList"
          // props.id
          params={{productId: state.productId }} 
          pageSize={10}
          title = '请选择关联通用类产品'
          iconClick={iconClick}
          onOk={(e, row) => {
            row && _this.voinfo.setData({
              //productName: row.productName,
              //brandCreditIncCustIds: row.id,
              relatedCommonProduct:row.id,
              relatedCommonProductName:row.productName
            });
          }}
        />
      );
    }); 

    _this.voinfo.setItemSuffix('relatedSubIndProductName', () => {
      return (
        <DataTablePicker
          dataFormId="product-RelatedSubIndProdChooseList"
          // props.id
          params={{productId: state.productId }}
          pageSize={10}
          title = '请选择关联细分行业类产品'
          onOk={(e, row) => {
            row && _this.voinfo.setData({
              relatedSubIndProduct:row.id,
              relatedSubIndProductName:row.productName
            });
          }}
        />
      );
    }); 
  }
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
  debugger
  const dom = document.getElementById(`${pageId}-treeDetail`);

  return <div>
  
  <DetailInfo
      dataFormId="product-productInfo"
      params={{
        id:props.id
      }}
      formReady={formReady}
      dataReady={dataReady}
      saveMessageEnable={false}
      labelWidth={"100px"}
      reading={props.readOnly}
  />

  {state.flag &&<IndustryConstInfo
    id= {state.productId}
    readOnly={props.readOnly}
    ref={industryConstInfo}/>}
  {state.flag &&  <ProductBrand
    id= {state.productId}
    readOnly={props.readOnly}
    ref={productBrand}/>}
  {state.flag && <ProductSupplier
    id= {state.productId} isEnabledSupplierBlacklist={state.isEnabledSupplierBlacklist}
    readOnly={props.readOnly}
    ref={productSupplier}/>}
  {state.flag && <TenantOrCredit
    id= {state.productId} isEntityLoaned={state.isEntityLoaned} isEnabledRenterWhitelist={state.isEnabledRenterWhitelist}
    readOnly={props.readOnly}
    ref={tenantOrCredit}/>}
  {state.flag && <ExhibitionTeam
    id= {state.productId}
    readOnly={props.readOnly}
    ref={exhibitionTeam}/>} 
  {state.flag &&<FinanceConstInfo 
    id= {state.productId}
    readOnly={props.readOnly}
    ref={financeConstInfo}/>}
  {state.flag &&<CreditIncConstInfo
    id= {state.productId}
    readOnly={props.readOnly}
    ref={creditIncConstInfo}/>}
  {state.flag &&<RiskModelConfig
    id= {state.productId}
    readOnly={props.readOnly}
    ref={riskModelConfig}/>}
 {state.flag &&<ProdWkflConfig
    id= {state.productId}
    readOnly={props.readOnly}
    applicationScenario={_this.voinfo.getValue('applicationScenario')}
    ref={prodWkflConfig}/>}
  {state.flag &&<ProdFileListConfig
    id= {state.productId}
    readOnly={props.readOnly}
    ref={prodFileListConfig}/>}
  <CommonDocListItemList
      objectId={props.param.id}
      objectType={props.workflowTypeOrigin}
      hideHistory={true}
      readOnly={props.param.readOnly}
  />
  </div>
  
}

const getProductId = (callback) => {
  _this.voinfo.saveWithoutValidate((err, values) => {
    state.productId = values.id;
    _this.voinfo.setValue('id',state.productId);
    state.flag = true;
    // 回调
    callback && callback();
  }).catch(e=>{
      _this.$Message.error('页面初始化失败')
  })
}

const getVoInfo = () => {
  return _this.voinfo
}

defineExpose({
  getVoInfo,
  flag: _this.flag,
})
</script>
<style lang='less'>

</style>
