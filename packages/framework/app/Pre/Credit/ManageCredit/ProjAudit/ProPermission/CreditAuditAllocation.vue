<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {Button, DataTable, DetailInfo, Message, openModal, DataTablePicker} from "@amix/components"

import {nextTick, reactive} from 'vue'
import {cache} from "@amix/tools";

let _this = getCurrentInstance().proxy
const props = defineProps({
  param: Object,
  readOnly: Boolean,
})
const state = reactive({
  showCtr: false,
  custIds: '',
})

const applyId = props.param.applyId;
const fromId = props.param.fromId;
const taskDefKey = props.param.workflowTask.taskDefKey;

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  if (!props.readOnly && taskDefKey === 'CreditAllocation_task01') {
    _this.voinfo.setItemSuffix('toName', () => {
      return (
          <DataTablePicker
              dataFormId="system-SelectUserList"
              params={{userId: cache.getUser().id, selectType: 7}}
              contextPath="config"
              pageSize={5}
              title={'请选择接收人'}
              onOk={(e, row) => {
                if (row) {
                  _this.voinfo.setData({
                    toId: row.managerId,
                    toName: row.empName,
                    toOrg: row.orgName,
                    toOrgId: row.orgId
                  })

                  _this.voinfo.saveWithoutValidate();
                  _this.afterList.getData().map(item => {
                    item.toId = row.managerId;
                  });
                  _this.afterList.saveData().then(res => {
                    _this.afterList.refresh()
                  });

                }
              }}
          />
          // <DataTablePicker
          //     dataFormId="creditconfig-credit_pickUser"
          //     contextPath="config"
          //     pageSize={10}
          //     title = '请选择接收人'
          //     onOk={(e, row) => {
          //       row && _this.voInfo.setData({
          //         toId: row.id,
          //         toName: row.name + '（' + row.code+'）',
          //         toOrg: row.orgName,
          //         toOrgId: row.orgId
          //       });
          //     }}
          // />

      )
    })
  }

}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('transferAll', (text) => changeTransferAll(text))
  changeTransferAll(_this.voinfo.getValue('transferAll'))
}
const formReadyPer = (volist) => {
  _this.volist = volist
  if (!props.readOnly && taskDefKey === 'CreditAllocation_task01') {

    _this.volist.addButton([{
      name: '添加',
      type: "primary",
      selectBind: true,
      onClick: select
    }])
  }

}

const dataReadyPer = (voinfo) => {

}
const formReadyAfter = (volist) => {
  _this.afterList = volist;
  if (!props.readOnly && taskDefKey === 'CreditAllocation_task01') {

    _this.afterList.addButton([{
      name: '移除',
      type: "primary",
      selectBind: true,
      onClick: unselect
    }])
  }
}

const dataReadyAfter = (volist) => {
  _this.afterList = volist;

}

const select = () => {
  if (_this.volist.getSelectedRows().length === 0) {
    _this.$Message.error('至少选中一条数据！');
    return;
  }
  if (!_this.voinfo.getValue('toId')) {
    _this.$Message.error('请先选择接收人')
    return;
  }


  let info = '';
  let ifSub = _this.volist.getSelectedRows().some(item => {
    if (!(item.subStatus === null || item.subStatus === '')) {
      info = '【' + item.projNo + item.lesseeName + '】或有状态不为空，不可勾选！'
      return true
    }
    return false
  });
  if (ifSub) {
    _this.$Message.error(info)
    return;
  }

  let ifApproving = _this.volist.getSelectedRows().some(item => {
    if ('approving' === item.projStatus) {
      info = '【' + item.projNo + item.lesseeName + '】项目审批中，不可勾选！'
      return true
    }
    return false
  });
  if (ifApproving) {
    _this.$Message.error(info);
    return;
  }

  _this.voinfo.saveWithoutValidate();
  _this.afterList.saveData(_this.volist.getSelectedRows().map(item => {
    return {
      transferId: applyId,
      toId: _this.voinfo.getValue('toId'),
      fromId: fromId,
      projManageId: item.projManageId
    }
  })).then(res => {
    _this.volist.refresh()
    _this.afterList.refresh()
  })

}
const unselect = () => {
  if (_this.afterList.getSelectedRows().length === 0) {
    _this.$Message.error('至少选中一条数据！');
    return;
  }
  _this.afterList.deleteRows(_this.afterList.getSelectedRows()).then(r => {
    _this.volist.refresh()
    _this.afterList.refresh()
  })
}
const changeTransferAll = (value) => {
  if (value === '1') {
    _this.volist.setSelectedRows(_this.volist.getData())
  } else {
    _this.volist.setSelectedRows([])
  }
}

const tempSave = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveWithoutValidate(), _this.afterList.saveData()]).then(r => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}

const save = (cb) => {
  if (_this.voinfo.getValue('transferType') === '3') {
    let value = _this.voinfo.getValue('transferReason');
    if (value === '' || value === null || value === undefined) {
      _this.$Message.error('说明字段必输');
      return;
    }
  }

  if (_this.afterList.getData().length == 0) {
    _this.$Message.error('未添加移交项目')
    return;
  }
  let ifApproving = _this.afterList.getData().some(item => {
    if ('approving' === item.projStatus) {
      return true
    }
    return false
  });
  if (ifApproving) {
    _this.$Message.error('不能移交审批中的项目')
    return;
  }

  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveData(), _this.afterList.saveData()]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })

}


const _renderEnterpriseInfo = () => {
  return <div>
    <div>
      <Fieldset legend="基本信息">
        <DetailInfo
            dataFormId="credit-credit_audit_allocation"
            params={{applyId: applyId}}
            formReady={formReady}
            dataReady={dataReady}
            saveMessageEnable={false}
            reading={(props.readOnly || taskDefKey !== 'CreditAllocation_task01')}
            contextPath="pre"
        />
      </Fieldset>
    </div>
    <div>
      {taskDefKey === 'CreditAllocation_task01' &&
          <Fieldset legend="待选择项目">
            <DataTable
                dataFormId="credit-credit_audit_allocation_item"
                formReady={formReadyPer}
                dataReady={dataReadyPer}
                selectionType="multiple"
                scroll={{
                  x: 1000,
                  y: 400
                }}
                pageSize={10}
                params={{fromId: fromId, applyId: applyId}}
                contextPath="pre"

            />
          </Fieldset>
      }
      <Fieldset legend="已选择项目">
        <DataTable
            dataFormId="credit-credit_audit_allocation_item2"
            formReady={formReadyAfter}
            dataReady={dataReadyAfter}
            params={{applyId: applyId}}
            selectionType="multiple"
            pageSize={10}
            scroll={{
              x: 1000,
              y: 400
            }}
            saveMessageEnable={false}
            contextPath="pre"
        />
      </Fieldset>

    </div>
  </div>;
}


defineExpose({
  // 暴露方法供父组件调用
  save,
  tempSave
})
</script>
<style lang='less'>
</style>
  