<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {DataTable, DetailInfo, TopFixed, DataTablePicker} from "@amix/components"

import {reactive} from 'vue'
import {cache} from "@amix/tools";
import dayjs from "dayjs";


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
  // _this.voinfo.setValue("createdBy",cache.getUser().name);
  // _this.voinfo.setValue("createdTime",dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'));
  if (!props.readOnly && taskDefKey === 'ProAllocation_task01') {

    _this.voinfo.setItemSuffix('toName', () => {
      return (
          <DataTablePicker
              dataFormId="system-SelectUserList"
              contextPath="config"
              pageSize={5}
              title={'请选择接收人'}
              params={{selectType: 5, userId: cache.getUser().id}}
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
      )

    })
  }
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const formReadyPer = (volist) => {
  _this.volist = volist
  if (!props.readOnly && taskDefKey === 'ProAllocation_task01') {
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
  if (!props.readOnly && taskDefKey === 'ProAllocation_task01') {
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

  let ifApproving = _this.volist.getSelectedRows().some(item => {
    if ('Transfer' === item.subStatus) {
      return true
    }
    return false
  });
  if (ifApproving) {
    _this.$Message.error('项目移交中，不支持重复移交！')
    return;
  }

  _this.$openLoading()
  _this.$rest.post('/pro/permission/checkRelationProAndCtr', {projNos: _this.volist.getAllSelectedRows().map(item => item.projNo)}, undefined,'pre').then(res => {
    _this.$closeLoading()

    if (res.code === '00000000') {
      if (res.data.errMsg) {
        _this.$Message.error(res.data.errMsg);
      } else{
        _this.voinfo.saveWithoutValidate();
        _this.afterList.saveData(_this.volist.getSelectedRows().map(item => {
          return {
            transferId: applyId,
            toId: _this.voinfo.getValue('toId'),
            fromId: fromId,
            toOrgId: _this.voinfo.getValue('toOrgId'),
            projManageId: item.projManageId
          }
        })).then(res => {
          _this.volist.refresh()
          _this.afterList.refresh()
        })
      }
    }else{
      _this.$Message.error(res.data.errMsg);
    }
  })

}


const unselect = () => {
  if (_this.afterList.getSelectedRows().length === 0) {
    _this.$Message.error('至少选中一条数据！');
    return;
  }
  // _this.afterList.removeRows(_this.afterList.getSelectedRows())
  _this.afterList.deleteRows(_this.afterList.getSelectedRows()).then(r => {
    _this.volist.refresh()
    _this.afterList.refresh()
  })
}


const save = () => {
  if (_this.voinfo.getValue('transferType') === '3') {
    let value = _this.voinfo.getValue('transferReason');
    if (value === '' || value === null || value === undefined) {
      _this.$Message.error('说明字段必输');
      return;
    }
  }

  if (_this.afterList.getData().length == 0) {
    _this.$Message.error('未添加分配项目')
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
const tempSave = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveWithoutValidate(), _this.afterList.saveData()]).then(r => {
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
            dataFormId="credit-pro_premission_allocation"
            formReady={formReady}
            dataReady={dataReady}
            contextPath={'pre'}
            saveMessageEnable={false}
            params={{applyId: applyId}}
            reading={(props.readOnly || taskDefKey !== 'ProAllocation_task01')}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="待选择项目信息">
        <DataTable
            dataFormId="credit-pro_premission_allocation_item"
            formReady={formReadyPer}
            dataReady={dataReadyPer}
            contextPath={'pre'}
            selectionType="multiple"
            params={{applyId: applyId}}
            // scroll={{
            //   x: 1000,
            //   y: 400
            // }}
        />
      </Fieldset>
      <Fieldset legend="已选择项目信息">
        <DataTable
            dataFormId="credit-pro_premission_allocation_item2"
            formReady={formReadyAfter}
            dataReady={dataReadyAfter}
            selectionType="multiple"
            contextPath={'pre'}
            pageSize={0}
            saveMessageEnable={false}
            params={{applyId: applyId}}
            // scroll={{
            //   x: 1000,
            //   y: 400
            // }}
        />
      </Fieldset>

    </div>
  </div>
}


defineExpose({
  // 暴露方法供父组件调用
  save,
  tempSave
})
</script>
<style lang='less'>
</style>
  