<template>
  <component :is='_renderGreyList'></component>
</template>

<script lang="jsx" setup>
import { Upload } from '@amix/components';

import AddGreyList from './AddGreyList.vue'
import GreyListInfo from './GreyListInfo.vue'
import {getPermissions} from "@/lib/permissions";


let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '加入',
      type: 'primary',
      permissionCode: 'B26',
      onClick: addGreyList
    },
    {
      selectBind: true,
      name: '修改',
      type: 'primary',
      permissionCode: 'B27',
      onClick: updateGreyList
    },
    {
      name: '移出',
      icon: 'Icon-Btn-Download-4',
      type: 'primary',
      permissionCode: 'B28',
      onClick: deleteGreyList
    },
    {
      name: '导出',
      type:'secondary',
      permissionCode: 'B30',
      onClick: () => exportExcel(true)
    },
    {
      name: '下载模版',
      type:'secondary',
      permissionCode: 'B31',
      onClick: () => downTemplateData()
    }]
  )
    if(getPermissions('B29')){
      _this.voList.addTemplate([
    <Upload
        name='导入'
        action={'/greyList/uploadGreyList'}
        onChange={uploadTestDataCallback2}
    />
  ])
    
    }
  
}

const dataReady = (voList) => {
};
const uploadTestDataCallback2 = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    _this.voList.refresh()
  }
   if (status === 'error') {
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message)
    _this.voList.refresh()

  }
}

const downTemplateData = () => {
  _this.$rest.download('/greyList/downloadTemplate')
}
const addGreyList = () => {
  _this.$openModal(<AddGreyList/>, {
      title: '加入灰名单',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.saveAddGreyList ((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
          }
        })
      },
      refresh:() => {/* 保存后刷新处理 */}
    })
}
const updateGreyList =() =>{
  const record = _this.voList.getSelectedRows()[0]
  toDetail(record)

}
const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll,'灰名单客户'+_this.$dayjs(new Date()).format('YYYYMMDD')+'.xlsx')

}
const toDetail=(record)=>{
   _this.$openModal(<GreyListInfo id={record.blackListId}/>, {
      title: record.custName,
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.saveGreyList((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
          }
        })
      },
      refresh:() => {/* 保存后刷新处理 */}
    })

}





const editGreyList = () => {
  const menuId = _this.voList.getSelectedRows()[0].id
  openGreyListModal(menuId, langData.base.appframe.system.editMenu)
}

const openGreyListModal = (id, title) => {
  _this.$openModal(<GreyListInfo/>, {
    title,
    defaultButton: true,
    ...props,
    id,
    onOk: (modal, component) => {
      component.saveGreyList((errors, values) => {
        if (!errors) {
          modal.close()
        }
      })
    },
    refresh: tableRefresh
  })
}

const deleteGreyList = () => {
  _this.$rest.get(`/blackList/startMoveOutFlow/${'GreyList'}`).then((res) => {
    _this.$flexTabs.open('移出灰名单申请','Cust/CustomerMana/BlackList/BlackListMoveOutProcessor',{
      record:res.record
    })
  }).catch(e=>{
    _this.$Message.error(e.message || '发起失败');
  })
    
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderGreyList = () => {
  return (
      <DataTable
         dataFormId="cust-GreyList"
         formReady={formReady}
         dataReady={dataReady}
         autoScroll={true}
         params={{}}
         contextPath={'cust'}
         pageSize={20}
      />
  )
}
</script>
<style lang='less'>
</style>

