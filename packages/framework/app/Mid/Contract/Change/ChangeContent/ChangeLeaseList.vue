<template>
    <component :is='render'></component>
</template>

<script lang="jsx" setup>

import { DetailInfo } from '@amix/components';
import * as rest from "@amix/components/src/rest";
import { cache} from '@amix/tools';
import { isEmpty } from "@amix/tools/src/utils";

const menu = JSON.parse(cache.getItem('menu'))
const props = defineProps(['contractApplyId','originalContractApplyId','bizType','bizDirectionBig','readOnly','dataReady',
  'isChange','compareL','compareR','compareId','showDiff'])
let _this  = getCurrentInstance().proxy;

let insThis = {}
insThis.projManageId = props.param.projManageId
insThis.contractApplyId = props.param.contractApplyId
insThis.relationType = props.param.relationType
insThis.relationId = props.param.relationId
insThis.bizType = props.param.bizType
insThis.bizDirectionBig = props.param.bizDirectionBig

insThis.supCustId = props.param.supCustId
insThis.supCustName = props.param.supCustName

const state = reactive({
  readOnly: props.readOnly,
  showSupply: false,
  bizType: null,
  isDirect: null,
  bizDirectionBig: null,
  colShowHide: [],
  showInfo: null,
  canModifyLease: false,
  taskDefKey: props.param?.record?.taskDefKey,
  showAutoStorage: false
})
state.bizType = insThis.bizType
state.bizDirectionBig = insThis.bizDirectionBig

const refreshComm = () => {
  state.showSupply = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  state.isDirect = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(state.bizType)
  state.showInfo = (state.bizType) && ['BACK_LEASE_MOV', 'BACK_LEASE_IMMOV'].includes(state.bizType)
  if (insThis.voInfo) {
    state.canModifyLease = insThis.voInfo.getValue('canModifyLease')

  }
}

const dataReady = (voList) => {
  _this.voList = voList
  //setColumnVisible
  let showSupply = state.showSupply;

  let columenShowHide = [];
  columenShowHide.push({"c": "model1", "s": true});
  columenShowHide.push({"c": "model", "s": false});
  // columenShowHide.push({"c":"unit","s":false});
  columenShowHide.push({"c": "unitPrice", "s": true});
  columenShowHide.push({"c": "totalPrice", "s": true});
  columenShowHide.push({"c": "buyUnitPrice", "s": false});
  columenShowHide.push({"c": "buyTotalPrice", "s": false});
  columenShowHide.push({"c": "equipmentSource", "s": true});
  columenShowHide.push({"c": "tradeType", "s": true});
  columenShowHide.push({"c": "isExceedPriceLimit", "s": true});
  columenShowHide.push({"c": "supplierName", "s": true});
  columenShowHide.push({"c": "isFirstCooperation", "s": true});
  columenShowHide.push({"c": "dateNodedeliveryTimeWay", "s": true});
  columenShowHide.push({"c": "dateNode", "s": true});
  columenShowHide.push({"c": "timeNode", "s": true});
  columenShowHide.push({"c": "deliveryTime", "s": true});
  columenShowHide.push({"c": "warrantyPeriod", "s": true});
  columenShowHide.push({"c": "supplierGrade", "s": true});
  columenShowHide.push({"c": "isProvideLongService", "s": true});
  columenShowHide.push({"c": "isProvideLockService", "s": true});
  columenShowHide.push({"c": "equipSeller", "s": false});
  columenShowHide.push({"c": "invoiceNo", "s": false});
  columenShowHide.push({"c": "buyTime", "s": false});
  columenShowHide.push({"c": "equipmentDeliveryAddress", "s": true});
  columenShowHide.push({"c": "discountedUnitPrice", "s": false});
  columenShowHide.push({"c": "discountedTotlePrice", "s": false});
  columenShowHide.push({"c": "discountFactor", "s": false});
  columenShowHide.push({"c": "producerName", "s": true});
  columenShowHide.push({"c": "deliveryTimeWay", "s": true});
  columenShowHide.push({"c": "deliveryWay", "s": true});

  if (showSupply) {
    columenShowHide.forEach(x => _this.voList.setColumnVisible(x.c, (x.s)));
  } else {
    columenShowHide.forEach(x => _this.voList.setColumnVisible(x.c, (!x.s)));
  }
  // 租赁物信息中的交付时间填写方式、日期节点、交付方式、时间节点   修改时显示，只读时隐藏
  _this.voList.setColumnVisible("dateNode", false);
  _this.voList.setColumnVisible("timeNode", false);
  _this.voList.setColumnVisible("deliveryTimeWay", false);
  _this.voList.setColumnVisible("deliveryWay", false);

  showDeviceReg();

  state.colShowHide = columenShowHide;

  if(props.showDiff) {
    _this.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        _this.voList.setRowClass(record.contractRelaId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.contractRelaId, 'ro-table-diff-delete')
    })
  }
}

const showDeviceReg = () => {
  //deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
  let bizBig = (state.bizDirectionBig == '01')
  if (state.showSupply && bizBig) {
    _this.voList.setColumnVisible('deviceRegistrationNo', true);
    _this.voList.setColumnVisible('isObtainAuthorization', true);
  } else {
    _this.voList.setColumnVisible('deviceRegistrationNo', false);
    _this.voList.setColumnVisible('isObtainAuthorization', false);
  }
}

const formReady = (voList) => {
  _this.voList = voList
  refreshComm();
  state.showAutoStorage = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(state.bizType) && state.taskDefKey === 'ContractIssueFlow_05'
  _this.voList.setColumnVisible('isAutoStorage', state.showAutoStorage)


  _this.voList.setColumnTemplate("brandEquipRating", (text, record, i) => {
    if (isEmpty(text)){
      text = '--';
    }
    if (record?.brandId) {
      return (
          <a
              onClick={() => {
                if (hasMenu(menu, 'F10-01-01')) {
                  rest.get('/brand/getBrandInfoByCode', {brandCode: record?.brandId}, undefined, 'prod')
                      .then((res) => {
                        _this.$flexTabs.open("品牌详情", "Prod/Library/Brand/BrandDetail", {
                          brandId: res.data.brandId,
                          operationType: 'detail',
                          readOnly: true,
                        })
                      })
                } else {
                  _this.$Message.error("您暂无查看权限！");
                }
              }
              }
          >
            {text}
          </a>
      );
    }else {
      return text
    }
  });
}

const hasMenu = (menuList , targetId) =>{
  if(!menuList || menuList.length === 0) return false;
  for(const menu of menuList){
    const queue = [...menuList];
    while(queue.length>0){
      const current = queue.shift();

      if(current.id === targetId)  return true;

      if(current.children && current.children.length>0){
        queue.push(...current.children);
      }
    }
    return false;
  }
  return true;
}

const refresh = () => {
  _this.voList.refresh();
};

const render = () => {
    return (
        <DataTable
            dataFormId="contractissue-LeaseList"
            formReady={formReady}
            dataReady={dataReady}
            pageSize={0}
            contextPath="mid"
            compareL={props.compareL}
            compareR={props.compareR}
            compareId={props.compareId}
            showDiff={props.showDiff}
            majorKey="contractRelaId"
            reading={true}
            params={{
                contractApplyId: props.contractApplyId,
                originalContractApplyId: props.originalContractApplyId,
                isChange: props.isChange,
                showAutoStorage: state.showAutoStorage
            }}
            enableTotal
        />
    )
}
defineExpose({
  refresh
});
</script>
<style lang='less'></style>