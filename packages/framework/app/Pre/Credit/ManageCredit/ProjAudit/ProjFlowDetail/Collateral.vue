<template>
  <component :is='_rendercollateral'></component>
</template>

<script lang="jsx" setup>

import CollateralSingle from './CollateralSingle.vue';
import {onUnmounted} from "vue";//引入


let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps(["param", "reading"])
insThis.projManageId  = props.param.projManageId ||  props.projManageId
const state = reactive({
    readOnly:props.reading
})

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})


const formReady = (voList) => {
  insThis.voList = voList
  if(!state.readOnly){
    insThis.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: addColl
    }, {
      name: '修改',
      type: 'primary',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyColl
    },{
      name: '删除',
      type: 'primary',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deletecollateral
    },{
      name: '中登财产要素模板导出（应收账款质押）',
      // type: 'primary',
      onClick: downExcel
    },]);
  }
  // else{
  //   insThis.voList.addButton([
  //     {
  //     name: '中登财产要素模板导出（应收账款质押）',
  //     type: 'primary',
  //     onClick: downExcel
  //   },])
  // }
  insThis.voList.setColFixed(["collateralName","mortgagor","collateralAssessValue","collateralMethod","collateralType","collateralSpecies"], 'left');

  insThis.voList.setColFixed(["operator"], 'right');


  insThis.voList.setColumnTemplate('fileName', (text, record, i) => {
    if (record&&record.fileName&&!state.readOnly){
      return <><a onClick={() => downLoadFile(text, record, i)}>{text}</a><Icon onClick={() => deleteItem(record)} style={{ marginLeft: '10px' }} type={'gy-delete'}></Icon></>;
    } else {
      return <a onClick={() => downLoadFile(text, record, i)}>{text}</a>;
    }
  });

  if(state.readOnly) {
      insThis.voList.setColumnVisible('operator', false);
    }
}

const addColl = () => {
  _this.$openModal(<CollateralSingle param={{collId:null,projManageId:insThis.projManageId}} />, {
    title:"新增抵质押物信息",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCollateralSingle((errors, values) => {
        
        if(!errors){
          
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })

}

const modifyColl = () =>{
  const row = insThis.voList.getSelectedRow();
  _this.$openModal(<CollateralSingle param={{collId:row.id}} />, {
    title:"修改抵质押物信息",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCollateralSingle((errors, values) => {
        if(!errors){
          modal.close();
          tableRefresh();
        }
      })
    },
    refresh: tableRefresh
  })
}

const choseOne = (rows) => {
  return rows.length != 1;
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const dataReady = (voList) => {
  insThis.voList.setColumnTemplate('operator',(text, record, index) => {
    if(!state.readOnly && record.collateralSpecies=='11' && record.mortgagorType!='CUST_INFO_PERSON'){
    // if(!state.readOnly){
      return (
          <Upload  
            action={`/file/opr/uploadFile/pledgeLeaseElementsPreUpload`}
            onChange={(fileStatus,file)=>uploadFile(fileStatus,file,record)}
            contextPath={'config'}
            name={"上传"}
            classType={'link'}
          />       
        ) 
    }
  });

};
const downLoadFile=(text, record, i)=>{
     _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,undefined,undefined,undefined,'config');
 }


const deleteItem = (record) => {
  insThis.voList.invoke('deleteItem', record).then((value) => {
    tableRefresh();
  }).catch(e => {
    _this.$Message.error('删除中登财产要素（应收账款质押）发生错误!')
  });
}

const uploadFile = (fileStatus,file,record) => {
  if (fileStatus === 'done') {
    const list=insThis.voList.getData();
    record.fileName=file?.name;
    record.fileId=file?.response?.data?.fileId;
    insThis.voList.saveData([record]).then((res)=>{
      console.log(res)
      insThis.voList.refresh();
    });   
     _this.$Message.info(langData.base.appframe.configuration.uploadSuccessful)
    
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  }else if (fileStatus === 'error') {
    if(file.response && file.response.message){
      _this.$Message.error(file.response.message)
    }else{
      _this.$Message.error('上传失败')
    }
  }else{
      _this.$Message.error('上传失败')
  }
  
}

const deletecollateral = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

// 下载
const downExcel = () => {
  _this.$rest.download('/zdRecord/downloadPledgeTemplate', 'get', {}, undefined, 'default', 'config').then(res => {
    _this.$closeLoading()
  });
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _rendercollateral = () => {
  return (
      <DataTable
        noCard
         dataFormId="credit-CollateralInfo"
         formReady={formReady}
         dataReady={dataReady}
         //simpleTable={true}
         selectionType="multiple"
         params={{projManageId:props.param.projManageId,
           taskDefKey:props.param?.workflowTask?.taskDefKey}}
         contextPath = {'pre'}
         enableTotal
      />
  )
}
</script>
<style lang='less'>
</style>

