<template>
  <component :is='_renderLeaseInfo'></component>
</template>

<script lang="jsx" setup>

import LeaseSingle from './LeaseSingle.vue'
import ApprovedLeaseList from "./ApprovedLeaseList.vue";
import {DetailInfo, Upload} from '@amix/components';
import * as rest from "@amix/components/src/rest";
import { cache} from '@amix/tools';
import {onUnmounted} from "vue";

const menu = JSON.parse(cache.getItem('menu'))
const props = defineProps({
  param: {type: Object},
  reading: {type: Boolean},
  enableHightLight: {type: Boolean, default: true},
  showCanModifyLease: {type: Boolean, default: true},
  showOptions: {type: Boolean, default: true},
  getSubRegionComponent: Function,
  simpleTable: Boolean,
  isCompare: Boolean,
  isChange: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Boolean,
  ready: Function,
  baseInfoRef: Object,
  updatePaymentExtra: Function
})
let _this = getCurrentInstance().proxy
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
  readOnly: props.reading,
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
state.bizDirectionBig = insThis.bizDirectionBig;

onUnmounted(() => {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const refreshComm = () => {
  state.showSupply = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  state.isDirect = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(state.bizType)
  state.showInfo = (state.bizType) && ['BACK_LEASE_MOV', 'BACK_LEASE_IMMOV'].includes(state.bizType)
  // if (insThis.voInfo) {
  //   state.canModifyLease = insThis.voInfo.getValue('canModifyLease')
  // }
  state.canModifyLease = props.param.canModifyLease

}


const dataReady = (voList) => {
  insThis.voList = voList
  props.ready && props.ready()
  columnShow();
  //高亮显示
  if (props.enableHightLight) {
    diffProjEquipInfoCellHightLight()
  }

}
const formReady = (voList) => {
  insThis.voList = voList;

  refreshComm();

  if (!state.showInfo) {
    insThis.voList.setColumnVisible('contractAcceptResult', false);
    insThis.voList.setColumnVisible('equipCondition', false);
  }

  if (!state.readOnly) {
    const buttons = [];
    if (state.canModifyLease === 'Y') {
      buttons.push(
          {
            name: '新增',
            type: 'primary',
            icon: 'Icon-Btn-Add-2',
            onClick: addLease
          },
          {
            name: '修改',
            type: 'primary',
            selectBindTip: '只能选择一条数据',
            selectBind: rows => choseOne(rows),
            onClick: modifyLease
          },
          {
            name: '删除',
            type: 'primary',
            selectBindTip: '至少选择一条数据',
            selectBind: rows => isBtnDisabled(rows),
            onClick: deleteLease
          },
          {
            name: '引入已审核租赁物',
            disabled: !state.showInfo,
            onClick: importApproved
          },
          {
            name: '复制',
            selectBindTip: '只能选择一条数据，且引入的已审核租赁物无法复制',
            selectBind: rows => notbackLease(rows),
            onClick: copyLease
          },
          {
            name: '导出Excel',
            onClick: exportExl
          },
          {
            name: '下载导入模板',
            onClick: downTemplateData
          }
      )

    } else {
      buttons.push(
          {
            name: '修改',
            type: 'primary',
            selectBindTip: '只能选择一条数据',
            selectBind: rows => choseOne(rows),
            onClick: modifyLease
          },
          {
            name: '导出Excel',
            onClick: exportExl
          }
      )
    }
    if (props.showOptions) {
      insThis.voList.addButton(buttons)
    }
    if (props.showOptions && state.canModifyLease === 'Y') {
      insThis.voList.addTemplate([
        <Upload
            name='导入Excel'
            action={`/contractEquip/importExcel/${insThis.contractApplyId}`}
            onChange={Callback}
        />
      ])
    }

  } else {
    // 合同签约流程放开修改按钮
    let taskDefKey = props?.param?.workflowTask?.taskDefKey;
    let finishTime = props?.param?.workflowTask?.finishTime;

    if (!state.showSupply) {
      if ((taskDefKey === "ContractSignFlow_01" || taskDefKey === "ContractSignFlow_03" || taskDefKey === "ContractSignFlow_06") && !finishTime) {
        insThis.voList.addButton([{
          name: '修改',
          type: 'primary',
          selectBindTip: '只能选择一条数据',
          selectBind: rows => choseOne(rows),
          onClick: modifyLease
        }])
      }
    }

    props.showOptions && insThis.voList.addButton({
      name: '导出Excel',
      onClick: exportExl
    })
  }
  state.showAutoStorage = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(state.bizType) && state.taskDefKey === 'ContractIssueFlow_05'
  insThis.voList.setColumnVisible('isAutoStorage', state.showAutoStorage)

  insThis.voList.setColumnTemplate("equipmentCode", (text, record, i) => {
    return (
        <a
            onClick={() => {
              rest.get('/equip/findEquipByCode', {equipCode: record?.equipmentCode}, undefined, 'prod')
                  .then((res) => {
                    _this.$flexTabs.open("设备详情", "Prod/Library/Equip/EquipInfo", {
                      equipId: res.data.equipId,
                      operationType: 'detail',
                      readOnly: true,
                    })
                  })
            }
            }
        >
          {text}
        </a>
    );
  });


  insThis.voList.setColumnTemplate("brandEquipRating", (text, record, i) => {
    if (isEmpty(text)) {
      text = '--'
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
    } else {
      return text
    }
  });
}

const hasMenu = (menuList, targetId) => {
  if (!menuList || menuList.length === 0) return false;
  for (const menu of menuList) {
    const queue = [...menuList];
    while (queue.length > 0) {
      const current = queue.shift();

      if (current.id === targetId) return true;

      if (current.children && current.children.length > 0) {
        queue.push(...current.children);
      }
    }
    return false;
  }
  return true;
}

const diffProjEquipInfoCellHightLight = () => {
  const data = insThis.voList.getData()
  data.map(item => {
    if (item.projEquipId === null || item.projEquipId === undefined) {
      const diffKeys = [];
      let objectType = props?.param?.workflowTask?.workflowProc?.objectType;
      if (!diffKeys.contains('invoiceNo') && (objectType === "ContractSignFlow" || objectType === "ContractChangeFlow") && item.equipId1) {
        if (item.invoiceNo1 !== item.invoiceNo) {
          diffKeys.push('invoiceNo')
        }
      }
      if (!diffKeys.contains('serialNumber') && (objectType === "ContractSignFlow" || objectType === "ContractChangeFlow") && item.equipId1) {
        if (item.serialNumber1 !== item.serialNumber) {
          diffKeys.push('serialNumber')
        }
      }

      const alist = ['invoiceNo', 'serialNumber'];
      if (diffKeys.length > 0) {
        insThis.voList.setCellsStyle(item, diffKeys, {background: '#FF0000'});
      } else {
        insThis.voList.setCellsStyle(item, alist, {background: '#FFFFFF'});
      }
    } else {
      insThis.voList.invoke('getProjEquipInfo', {projEquipId: item.projEquipId})
          .then(res => {
            const diffKeys = Object.keys(item)
                .filter(k => !['id', 'projEquipId', '__key', 'createdTime', 'createdBy', 'updatedTime', 'updatedBy', 'model1'].contains(k))
                .filter(k => (!isEmpty(item[k]) && !isEmpty(res[k]) && item[k].toString().replace(' ', '') !== res[k].toString().replace(' ', '')) || (isEmpty(item[k]) && !isEmpty(res[k])) || (!isEmpty(item[k]) && isEmpty(res[k])))
            if (diffKeys.contains('model')) {
              diffKeys.push('model1')
            }
            let objectType = props?.param?.workflowTask?.workflowProc?.objectType;
            if (!diffKeys.contains('invoiceNo') && (objectType === "ContractSignFlow" || objectType === "ContractChangeFlow") && item.equipId1) {
              if (item.invoiceNo1 !== item.invoiceNo) {
                diffKeys.push('invoiceNo')
              }
            }

            if (!diffKeys.contains('serialNumber') && (objectType === "ContractSignFlow" || objectType === "ContractChangeFlow") && item.equipId1) {
              if (item.serialNumber1 !== item.serialNumber) {
                diffKeys.push('serialNumber')
              }
            }
            insThis.voList.setCellsStyle(item, diffKeys, {background: '#FF0000'})
          })
    }
  })
}

function isEmpty(str) {
  return !str || str.length === 0;
}

const Callback = (status, ret) => {
  if (status === 'done') {
    const result = ret.response.data
    if (result != null && result != '') {
      _this.$Message.error(result)
    } else {
      _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    }
    insThis.voList.refresh()
  }
  if (status === 'error') {
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message)
    insThis.voList.refresh()
  }
}
const exportExl = () => {
//  insThis.voList.exportExcel(true, '赁物信息.xlsx');
  _this.$rest.download(`/contractEquip/exportExcel`, 'get',
      {contractApplyId: insThis.contractApplyId}, undefined, 'default', 'mid').then(res => {
    _this.$closeLoading()
  })
}

const copyLease = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  insThis.voList.invoke('copyLease', {contractApplyId: insThis.contractApplyId, dataList: selectedRows}).then(() => {
    insThis.voList.refresh();
    _this.$Message.success(langData.base.app.project.saveSuccess);
  });
}
const downTemplateData = () => {
  _this.$rest.download(`/contractEquip/downloadTemplate`, 'get',
      {bizType: state.bizType}, undefined, 'default', 'mid').then(res => {
    _this.$closeLoading()
  })
}
//设置列是否展示
const columnShow = () => {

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
  columenShowHide.push({"c": "serialNumber", "s": false});

  if (showSupply) {
    columenShowHide.forEach(x => insThis.voList.setColumnVisible(x.c, (x.s)));
  } else {
    columenShowHide.forEach(x => insThis.voList.setColumnVisible(x.c, (!x.s)));
  }
  // 租赁物信息中的交付时间填写方式、日期节点、交付方式、时间节点   修改时显示，只读时隐藏
  insThis.voList.setColumnVisible("dateNode", false);
  insThis.voList.setColumnVisible("timeNode", false);
  insThis.voList.setColumnVisible("deliveryTimeWay", false);
  insThis.voList.setColumnVisible("deliveryWay", false);

  showDeviceReg();
  state.colShowHide = columenShowHide;
}

const showDeviceReg = () => {
  //deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
  let bizBig = (state.bizDirectionBig == '01')
  if (state.showSupply && bizBig) {
    insThis.voList.setColumnVisible('deviceRegistrationNo', true);
    insThis.voList.setColumnVisible('isObtainAuthorization', true);
  } else {
    insThis.voList.setColumnVisible('deviceRegistrationNo', false);
    insThis.voList.setColumnVisible('isObtainAuthorization', false);
  }
}


const pushBizDirectionBig = (value) => {
  state.bizDirectionBig = value
  if (insThis.voList) {
    showDeviceReg();
  }
}
const pushBizType = (value) => {
  state.bizType = value
  if (insThis.voList) {
    refreshComm();
  }
}


const addLease = () => {
  _this.$openModal(<LeaseSingle
      param={{
        leaseId: null,
        projManageId: insThis.projManageId,
        contractApplyId: insThis.contractApplyId,
        relationType: insThis.relationType,
        relationId: insThis.relationId,
        bizType: state.bizType,
        bizDirectionBig: state.bizDirectionBig,
        colShowHide: state.colShowHide,
        supCustId: insThis.supCustId,
        supCustName: insThis.supCustName,
        taskDefKey: props?.param?.workflowTask.taskDefKey
      }}/>, {
    title: "新增租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveLeaseInfo((errors, values) => {

        if (!errors) {

          modal.close();
          props.updatePaymentExtra && props.updatePaymentExtra();
        }
        refresh();
      })
    },
    refresh: refresh
  })


}
const modifyLease = () => {
  const row = insThis.voList.getSelectedRow();
  if (row.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  // 直租、形回针对单价unit_price处理
  let modifyType = 0;
  if ((props.param.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(props.param.bizType)) {
    if (row.unitPrice < 10000) {
      modifyType = 1;
    } else if (row.unitPrice >= 10000) {
      modifyType = 2;
    }
  }
  // 新品回针对单价buy_unit_price处理
  if ((props.param.bizType) && ['BACK_OF_NEW_LEASE_MOV'].includes(props.param.bizType)) {
    if (row.buyUnitPrice < 10000) {
      modifyType = 1;
    } else if (row.buyUnitPrice >= 10000) {
      modifyType = 2;
    }
  }

  _this.$openModal(<LeaseSingle param={{
    ...props.params,
    leaseId: row.equipmentId,
    projManageId: insThis.projManageId,
    contractApplyId: insThis.contractApplyId,
    relationType: insThis.relationType,
    relationId: insThis.relationId,
    bizType: state.bizType,
    bizDirectionBig: state.bizDirectionBig,
    colShowHide: state.colShowHide,
    taskDefKey: props?.param?.workflowTask?.taskDefKey,
    modifyType: modifyType,
    finishTime: props?.param?.workflowTask?.finishTime
  }}/>, {
    title: "修改租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      if (component.checkBeforeSave()) {
        const data = component.getData()
        const hasSpecialCreditIssuePremise = (row.totalPrice || 0) * 1.1 < (data.totalPrice || 0)
        component.saveLeaseInfo((errors, values) => {
          if (!errors) {
            hasSpecialCreditIssuePremise && props?.getSubRegionComponent('businessInfo')?.changeHasSpecialCreditIssuePremise('Y')
            modal.close();
            props.updatePaymentExtra && props.updatePaymentExtra();
          }
          refresh();
        }, {
          contractApplyId: insThis.contractApplyId,
          hasSpecialCreditIssuePremise: (row.totalPrice || 0) * 1.1 < (data.totalPrice || 0)
        })
      }
    },
    refresh: refresh
  })
}
const deleteLease = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除租赁物吗?',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows).then((res) => {
        if (!res) {
          props.updatePaymentExtra && props.updatePaymentExtra();
        }
      })
    },
    onCancel() {

    }
  })
}

const importApproved = () => {

  const cb = async () => {
    // 有形动产回租/不动产回租
    // BACK_LEASE_IMMOV	回租（不动产）
    // BACK_LEASE_MOV	回租（有形动产）
    let lesseeId=props.baseInfoRef.getLesseeId();
    let lesseeName=props.baseInfoRef.getLesseeName();
    if(!lesseeId || !lesseeName){
      _this.$Message.warn('未获取到租赁物相关信息');
      return;
    }
    try {
      const res = await _this.$rest.get(`/leasereview/getLeaseReviewCountByLesseeId/${lesseeId}`, {contextPath: 'prod'}, undefined, "prod");

      // hasEquipment 有租赁物，0 无，1有
      // （2）选择项目弹框-纯回-有租赁物
      _this.$openModal(<ApprovedLeaseList param={{
        lesseeId: lesseeId,
        lesseeName: lesseeName,
        contractApplyId: insThis.contractApplyId,
        noEquipment: res.data === 0,
        taskDefKey: state.taskDefKey
      }}/>, {
        title: "已审核租赁物",
        defaultButton: true,
        ...props,
        onOk: (modal, component, btn) => {
          btn.setDisabled(true);
          component.saveApprovedLeaseList((errors, values) => {
            if (!errors) {
              modal.close();

              refresh();
            } else {
              _this.$Message.error(errors);
            }
          });
        },
      })
    } catch (err) {
      _this.$Message.error(err.message);
    }
  };
  cb();
}


const refresh = () => {
  insThis.voList.refresh()
  if (insThis.voInfo) {
    insThis.voInfo.refresh()
  }
}

const saveLeaseInfo = (cb) => {
}
const getSave = () => {
  let result = [];
  if (state.showInfo) {
    result.push(new Promise((resovle, reject) => {
      // Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r => {
      //     insThis.voInfo.refresh({}, null, false);
      //     resovle()
      // }).catch(e => {
      //     insThis.voInfo.refresh({}, null, false);
      //     reject(e)
      // })
      resovle()
    }));
  }

  return result;
}

const choseOne = (rows) => {
  return rows.length !== 1;
}

const notbackLease = (rows) => {
  return rows.length !== 1 || !!rows[0].leaseReviewInfoId;
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const infoFormReady = (voInfo) => {
  insThis.voInfo = voInfo

}

const infoDataReady = (voInfo) => {
  insThis.voInfo = voInfo
  state.canModifyLease = insThis.voInfo.getValue("canModifyLease")
}

const _renderLeaseInfo = () => {
  return (
      <>
        {(props.param.bizType) && ['BACK_LEASE_MOV', 'BACK_LEASE_IMMOV'].includes(props.param.bizType) && props.showCanModifyLease &&

            <DetailInfo
                dataFormId="credit-ContractCanModifyLease"
                formReady={infoFormReady}
                dataReady={infoDataReady}
                params={{
                  projManageId: props.param.projManageId,
                }}
                reading={true}
                contextPath="pre"
            />}
        <DataTable
            dataFormId="contractissue-LeaseList"
            formReady={formReady}
            dataReady={dataReady}
            selectionType="multiple"
            contextPath="mid"
            params={{
              contractApplyId: props.param.contractApplyId,
              showAutoStorage: state.showAutoStorage,
              isChange: props.isChange
            }}
            majorKey="contractRelaId"
            reading={state.readOnly}
            simpleTable={props.simpleTable}
            compareL={props.compareL}
            compareR={props.compareR}
            compareId={props.compareId}
            showDiff={props.showDiff}
            pageSize={props.isCompare ? 0 : 10}
            enableTotal
        />
      </>
  )
}

defineExpose({
  // 暴露方法供父组件调用
  saveLeaseInfo,
  refresh,
  pushBizDirectionBig,
  pushBizType,
  getSave
})
</script>
<style lang='less'></style>