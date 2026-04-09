<template>
  <component :is='_renderindex'></component>
</template>

<script lang="jsx" setup>
import { Upload } from '@amix/components';
import AddBlackList from './AddBlackList.vue'
import BlackListInfo from './BlackListInfo.vue'
import BlackApplyPage from './BlackApplyPage.vue'
import {getPermissions} from "@/lib/permissions";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton(
    [{
      name: '加入',
      type: 'primary',
      permissionCode: 'B20',
      onClick: addBlackList
    },
    {
      selectBind: true,
      name: '修改',
      type: 'primary',
      permissionCode: 'B21',
      onClick: updateBlackList
    },
    {
      name: '移出',
      type: 'primary',
      permissionCode: 'B22',
      onClick: deleteindex
    },
  
    {
      name: '导出',
      type:'secondary',
      icon: 'Icon-Btn-Download-4',
      permissionCode: 'B24',
      onClick: () => exportExcel(true)
    },
    {
      name: '下载模版',
      type:'secondary',
      permissionCode: 'B25',
      onClick: () => downTemplateData()
    }]
  )
  if(getPermissions('B23')){
      insThis.voList.addTemplate([
      <Upload
        name='导入'
        action={'/blackList/uploadBlackList'}
        onChange={uploadTestDataCallback2}
        type={''}//去掉上传按钮的默认图标
    />
  ])
  }
  
}

const dataReady = (voList) => {
};
const downTemplateData = () => {
  _this.$rest.download('/blackList/downloadTemplate')
}
const uploadTestDataCallback2 = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    insThis.voList.refresh()
  }
  if (status === 'error') {
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message)
      insThis.voList.refresh()

  }
}


const deleteindex = () => {
  _this.$rest.get(`/blackList/startMoveOutFlow/${'BlackList'}`,undefined,undefined,'cust').then((res) => {
    _this.$flexTabs.open('移出黑名单申请','Cust/CustomerMana/BlackList/BlackListMoveOutProcessor',{
      record:res.record
    })
  }).catch(e=>{
    _this.$Message.error(e.message || '发起失败');
  })
}


const exportExcel = (isAll) => {
  insThis.voList.exportExcel(isAll,'黑名单客户'+_this.$dayjs(new Date()).format('YYYYMMDD')+'.xlsx')
}
const updateBlackList =()=>{
  const record = insThis.voList.getSelectedRows()[0]
  toDetail(record)
}

const toDetail=(record)=>{
   _this.$openModal(<BlackListInfo id={record.blackListId}/>, {
      title: record.custName,
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.saveBlackListInfo((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
          }
        })
      },
      refresh:() => {/* 保存后刷新处理 */}
    })

}
const addBlackList =() =>{
  _this.$openModal(<AddBlackList/>, {
      title: '加入黑名单',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.saveAddBlackList((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
          }
        })
      },
      refresh:() => {/* 保存后刷新处理 */}
    })
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _renderindex = () => {
  return (
      <DataTable
         dataFormId="cust-BlackList"
         autoScroll={true}
         formReady={formReady}
         dataReady={dataReady}
         params={{}}
         pageSize={20}
         contextPath={'cust'}
      />
  )
}
</script>
<style lang='less'>
</style>

