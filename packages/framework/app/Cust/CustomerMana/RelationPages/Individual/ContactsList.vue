<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>

import {onUnmounted, reactive} from 'vue';
import ContactsInfo from './ContactsInfo.vue'
import {readonly} from 'vue';
import {cache} from '@amix/tools';

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param: Object,
  contextPath: String
})

const state = reactive({})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voList) => {
  insThis.voList = voList
  if (props.param.readOnly) {
    insThis.voList.addButton([
      {
        selectBind: true,
        name: '查看详情',
        onClick: todetail
      }])
  } else {
    insThis.voList.addButton([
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
      },
      {
        selectBind: true,
        name: '查看详情',
        onClick: todetail
      }
    ])
  }
}
const dataReady = (voList) => {
  insThis.voList = voList
};

const tableRefresh = () => {
  props.param.customerChangeListRefresh &&props.param.customerChangeListRefresh()
  insThis.voList.refresh();
}

const todetail = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.warn('请选择一条信息');
    return;
  }
  _this.$openModal(<ContactsInfo
      param={{id: selectedRows[0].contactsId, relationId: null, readOnly: true}}
      contextPath={props.contextPath}/>, {
    title: '联系人详情',
    ...props,
    onOk: (modal, component) => {
    },
  })
}

const add = () => {
  _this.$openModal(<ContactsInfo param={{
    id: null,
    custId: props.param.custId,
    isAdd: 'Y',
    readOnly: props.param.readOnly,
    ownId: props.param.ownId
  }} contextPath={props.contextPath}/>, {
    title: '新增联系人',
    defaultButton: true,
    onOk: (modal, component) => {
      let isMainContactsFlag = '';
      let isRepayContacts = '';
      const create = [];
      insThis.voList.getData().forEach(row => {
        if (row.contactsStatus === 'Normal') {
          if (row.isMainContacts === 'Y') isMainContactsFlag = row.name;
          if (row.isRepayContacts === 'Default') isRepayContacts = row.name;
          const a = row.createBy + row.relationshipContacts + row.idNo +row.name;
          create.push(a)
        }
      })

      const b = _this.$cache.getUser().id + component.getData().getValue('relationshipContacts') + component.getData().getValue('idNo') + component.getData().getValue('name');
      if (create.indexOf(b) !== -1 ) {
        _this.$Message.error('请勿重复录入');
        return;
      }

      let content1 = ''
      let content2 = ''
      let content3 = ''
      if (isMainContactsFlag && isMainContactsFlag !== '' && component.getData().getValue('isMainContacts') === 'Y') {
        content1 += isMainContactsFlag
        content2 += '主联系人'
        content3 = component.getData().getValue('name')
      }

      if (isRepayContacts && isRepayContacts !== '' && component.getData().getValue('isRepayContacts') === 'Y') {
        if (content1 === '') {
          content1 += isRepayContacts
          content2 += '还款联系人'
          content3 = component.getData().getValue('name')
        } else {
          content1 += ('、' + isRepayContacts)
          content2 += ('、还款联系人')
        }
      }

      if (content1 === '') {
        component.addSave((errors, values) => {
          if (!errors) {
            modal.close()
            tableRefresh()
          }
        })
      } else {
        let content = '该客户项下已经存在' + content2 + '，是否需要将' + content3 + '更新为' + content2+'?'
        _this.$Modal.confirm({
          title: '确认',
          content: content,
          okText: '确定',
          cancelText: '取消',
          onOk: () => {
            component.addSave((errors, values) => {
              if (!errors) {
                modal.close()
                tableRefresh()
              }
            })
          }
        })
      }
    }
  })
}

const updateRow = () => {
  const row = insThis.voList.getSelectedRow()
  if (!row) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  if (row.contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }

  _this.$openModal(<ContactsInfo
      param={{id: row.contactsId, custId: null, readOnly: props.param.readOnly}}
      contextPath={props.contextPath}/>, {
    title: '修改联系人',
    width:'50%',
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      let isMainContacts = '';
      let isRepayContacts = '';
      let isRecipient = '';
      insThis.voList.getData().forEach(item => {
        if (item.contactsStatus === 'Normal') {
          if (item.isMainContacts === 'Y') isMainContacts = item.isMainContacts
          if (item.isRepayContacts === 'Y') isRepayContacts = item.isRepayContacts
          if (item.isRecipient === 'Y') isRecipient = item.isRecipient
        }
      })

      let isMainContacts_a = '';
      let isRepayContacts_a = '';
      let isRecipient_a = '';
      insThis.voList.getData().forEach(item => {
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isMainContacts === 'Y') {
          isMainContacts_a = item.isMainContacts
        }
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isRepayContacts === 'Y') {
          isRepayContacts_a = item.isRepayContacts
        }
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isRecipient === 'Y') {
          isRecipient_a = item.isRecipient
        }
      })

      if (isMainContacts_a === '' && component.getData().getValue('isMainContacts') === 'Y') {
        isMainContacts_a = 'Y'
      }
      if (isRepayContacts_a === '' && component.getData().getValue('isRepayContacts') === 'Y') {
        isRepayContacts_a = 'Y'
      }
      if (isRecipient_a === '' && component.getData().getValue('isRecipient') === 'Y') {
        isRecipient_a = 'Y'
      }

      let arr = [];
      if (isMainContacts !== '' && isMainContacts_a === '') arr.push('主联系人')
      if (isRepayContacts !== '' && isRepayContacts_a === '') arr.push('还款联系人')
      if (isRecipient !== '' && isRecipient_a === '') arr.push('收件人')

      if (arr.length > 0) {
        let content = '该客户项下必须有' + arr.join(',') + '，如需更换请直接勾选新的' + arr.join(',')
        _this.$Message.error(content);
        return;
      }

      let isMainContactsFlag = '';
      let isRepayContactslag = '';
      const create = [];
      insThis.voList.getData().forEach(row => {
        if (component.getData().getValue('contactsId') !== row.contactsId && row.contactsStatus === 'Normal') {
          if (row.isMainContacts === 'Y') isMainContactsFlag = row.name;
          if (row.isRepayContacts === 'Y') isRepayContactslag = row.name;
          const a = row.createBy + row.relationshipContacts + row.idNo + row.name;
          create.push(a)
        }
      })

      const b = component.getData().getValue('createBy') + component.getData().getValue('relationshipContacts') + component.getData().getValue('idNo') + component.getData().getValue('name');
      if (create.indexOf(b) !== -1 ) {
        _this.$Message.error('请勿重复录入');
        return;
      }

      let content1 = ''
      let content2 = ''
      let content3 = ''
      if (isMainContactsFlag && isMainContactsFlag !== '' && component.getData().getValue('isMainContacts') === 'Y') {
        content1 += isMainContactsFlag
        content2 += '主联系人'
        content3 = component.getData().getValue('name')
      }

      if (isRepayContactslag && isRepayContactslag !== '' && component.getData().getValue('isRepayContacts') === 'Y') {
        if (content1 === '') {
          content1 += isRepayContactslag
          content2 += '还款联系人'
          content3 = component.getData().getValue('name')
        } else {
          content1 += ('、' + isRepayContactslag)
          content2 += ('、还款联系人')
        }
      }

      if (content1 === '') {
        component.addSave((errors, values) => {
          if (!errors) {
            modal.close()
            tableRefresh()
          }
        })
      } else {
        let content = '该客户项下已经存在' + content2 + '，是否需要将' + content3 + '更新为' + content2+'?'
        _this.$Modal.confirm({
          title: '确认',
          content: content,
          okText: '确定',
          cancelText: '取消',
          onOk: () => {
            component.addSave((errors, values) => {
              if (!errors) {
                modal.close()
                tableRefresh()
              }
            })
          }
        })
      }
    }
  })
}

const handleDelete = () => {
  const rows = insThis.voList.getSelectedRows()
  if (rows[0].contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }
  if (rows[0].ownid !== _this.$cache.getUser().id && rows[0].createBy !== _this.$cache.getUser().id) {
    _this.$Message.error('只能删除创建人/归属人为自己的联系人信息');
    return;
  }

  let isMainContacts = '';
  let isRepayContacts = '';
  let isRecipient = '';
  let signatoryFlag = '';
  insThis.voList.getData().forEach(item => {
    if (item.contactsStatus === 'Normal') {
      if (item.isMainContacts === 'Y') isMainContacts = item.isMainContacts
      if (item.isRepayContacts === 'Y') isRepayContacts = item.isRepayContacts
      if (item.isRecipient === 'Y') isRecipient = item.isRecipient
      if (item.signatoryFlag === 'Default') signatoryFlag = item.signatoryFlag

    }
  })

  let isMainContacts_a = '';
  let isRepayContacts_a = '';
  let isRecipient_a = '';
    let signatoryFlag_a ='';

  insThis.voList.getData().forEach(item => {
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isMainContacts === 'Y') {
      isMainContacts_a = item.isMainContacts
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isRepayContacts === 'Y') {
      isRepayContacts_a = item.isRepayContacts
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isRecipient === 'Y') {
      isRecipient_a = item.isRecipient
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.signatoryFlag === 'Default') {
      signatoryFlag_a = item.signatoryFlag
    }
  })

  let arr = [];
  if (isMainContacts !== '' && isMainContacts_a === '') arr.push('主联系人')
  if (isRepayContacts !== '' && isRepayContacts_a === '') arr.push('还款联系人')
  if (isRecipient !== '' && isRecipient_a === '') arr.push('收件人')
    if (signatoryFlag !== '' && signatoryFlag_a === '') arr.push('默认签约人')


  if (arr.length > 0) {
    let content = '该客户项下必须有' + arr.join(',') + '，如需更换请直接勾选新的' + arr.join(',')
    _this.$Message.error(content);
    return;
  }

  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      rows[0].contactsStatus = 'Abandoned';
      insThis.voList.saveData(rows).then((res)=>{
        tableRefresh()
      })
    }

  });
}

const getSelectedRow = () => {
  return insThis.voList.getSelectedRow()
}

const _renderContactsInfo = () => {
  return (
      <DataTable
          dataFormId="cust-ContactsList_Individual"
          formReady={formReady}
          dataReady={dataReady}
          params={{custId: props.param.custId}}
          contextPath={props.contextPath}
          showPagination={false}
          pageSize={200}
      />
  )
}
defineExpose({
  getSelectedRow
})
</script>
<style lang='less'>
</style>

