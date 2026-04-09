<template>
  <component :is='_renderBankAccountsList'></component>
 
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import BankAccountInfo from './BankAccountsInfo.vue'

let _this  = getCurrentInstance().proxy
let insThis = {}

const props = defineProps({
  id: String,
  param : Object
})

insThis.roId = props.id

onUnmounted(() => {

})

const dataReady = (voList) => {
  insThis.voList = voList
  insThis.voList.getData().forEach((item)=>{
    item.provineCity = (item.province?insThis.voList.getDictItem('provinceCity',item.province)?.['name']:'')+(item.city?insThis.voList.getDictItem('provinceCity',item.city)?.['name']:'');
  })
}
const formReady = (voList) => {
  insThis.voList = voList
  
  if(!props.param.readOnly){
    insThis.voList.addButton(
    [
      {
      type: 'primary',
      name: '新增',
      onClick: add
    },
    {
      selectBind: true,
      type: 'primary',
      name: '修改',
      onClick: updateRow
    },
    {
      selectBind: true,
      type: 'primary',
      name: '删除',
      onClick: handleDelete
    }
    ]
  )
  }

}
const add = () =>{
  const  size = insThis.voList.getData().size();
  _this.$openModal(<BankAccountInfo
      param = {{id:null,custId:props.param.id,isAdd:'Y',custName:props.param.custName,size:size}}/>,
      {
        title: '新增银行账户信息',
        width:'600px',       
        defaultButton: true,
        onOk: (modal, component) => {
          component.addSave((errors, values) => {
            if (!errors) {
              modal.close()
              tableRefresh()
            }
          })
        },
      })
}

const tableRefresh = () => {
  insThis.voList.refresh();
}

const updateRow = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.error('请选择一条信息');
    return;
  }
   _this.$openModal(<BankAccountInfo param = {{id : selectedRows[0].bankAccountsId,custId:null}}/>, {
      title: '修改银行账户信息',
      width:'600px',  
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        let flag = false
        insThis.voList.getData().forEach( row => {
          if (row.isDefaultAccount === 'Y' && row.bankAccountsId !=component.getData().bankAccountsId ) flag=true
        })
        if (component.getData().isDefaultAccount === 'Y' && flag) {
          _this.$Modal.confirm({
            title: '请确认',
            content: `银行默认账户只能有一个，请确认是否将该账户设置为默认账户！`,
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
              component.addSave((errors, values) => {
                if (!errors) {
                  modal.close()  // 请求成功处理
                  tableRefresh()
                }
              })
            }
          });
        } else if((component.getData().isDefaultAccount === 'N' && !flag)){
            _this.$Message.error('必须有至少一个默认银行账户');
            return;
        }else{
          component.addSave((errors, values) => {
            if (!errors) {
              modal.close()  // 请求成功处理
              tableRefresh()
            }
          })
        }
      },
    })
}

const handleDelete = () => {
  const rows = insThis.voList.getSelectedRows()
  if (rows[0].isDefaultAccount === 'Y') {
    _this.$Message.error('该账户为默认账户，请先将该账户设置为非默认账户再进行删除。');
    return
  }
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      insThis.voList.deleteRows(rows);
    }
  });
}

const saveBankAccountsList = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(err.message)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderBankAccountsList = () => {
  return (
      <DataTable
          dataFormId="cust-BankAccounts"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'cust'}
          showPagination={false}
          pageSize={200}
          params={{id: props.param.id}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  
})
</script>
<style lang='less'>

</style>
