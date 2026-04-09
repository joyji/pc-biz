<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import RecordList from '../../../Mid/ESign/RecordList.vue'
import {openCustDetailPage} from "@/hooks/useAfterApiHook";

let _this  = getCurrentInstance().proxy
const attrs = useAttrs()
_this.voList = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: '发起签署',
    permissionCode: "B76",
    onClick: () => openTextTemplateInfo()
  },{
    name: "修改",
    selectBind: true,
    permissionCode: "B77",
    onClick: () => openTextTemplateInfoUpdate()
  }, {
    name: langData.base.appframe.configuration.delete,
    selectBind: true,
    permissionCode: "B78",

    onClick: deleteSelectedRows
  }, {
    name: '查看详情',
    selectBind: true,
    permissionCode: "B79",

    onClick: () => openSelectCreditInfo()
  }, {
    name: '下载',
    type:'secondary',
    selectBind: true,
    permissionCode: "B82",

    onClick: downLoadFiles
  }, {
    name: '刷新签约状态',
    type:'secondary',
    selectBind: true,
     permissionCode: "D300",
    onClick: refreshSignStatus
  }]);
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return (<a onClick={() => fileNameOpen(text, record, i)}>{text}</a>)
  })

  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => toDetail(record)}>{text}</a>;
  })
  _this.voList.setColFixed(['custCode','custName'],'left')

};

const toDetail = (record)=> {
  openCustDetailPage(_this, record.custId, true);
}

const fileNameOpen =(text, record, i) =>{
  // _this.$previewDocument({fileId:record.fileUrl,fileName:record.oldFileName})
console.log(record);
  const oldFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileUrl}`,{},'config');
  _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.oldFileName||record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
    url: oldFileUrl
  });
}
const openTextTemplateInfo = (record) => {
  _this.$flexTabs.open('征信授权书签署', 'Cust/Credit/CreditSign/SginRecordUpdateInfo', {
    preId:attrs.param.__id
  });
};

const openTextTemplateInfoUpdate = () => {
  const row = _this.voList.getSelectedRow()
  _this.voList.invoke('initUpdateCheck',row).then(() => {
        _this.$flexTabs.open('征信授权书签署修改', 'Cust/Credit/CreditSign/SginRecordUpdateInfo', {
          id: row.id,
          creditRecordIdNew:row.creditRecordId,
          preId:attrs.param.__id

        });
      }).catch(e=>{
        _this.$Message.error(e.message)
      })
  
};
const openSelectCreditInfo =()=>{
  const row = _this.voList.getSelectedRow()
  _this.$flexTabs.open('征信授权书签署查看', 'Cust/Credit/CreditSign/SginRecordUpdateInfo', {
          id: row.id,
          creditRecordIdNew:row.creditRecordId,
          flag: "1",
          preId:attrs.param.__id

        })
}
//操作记录
const handleShowRecord = (record) => {
  const dataList = _this.voList.getSelectedRow();
  if(dataList.signMethod==='2'){
    //线下
    _this.$Message.error('该客户为线下签署无操作记录')
    return;
  }

   _this.$openModal(<RecordList   />, {
     contractDocumentId: dataList.contractDocumentId,
     title: '操作记录',
     width: '88%',
     defaultButton: false
   })
  }
const downLoadFiles = () =>{
  const dataList = _this.voList.getSelectedRow();
  if (!dataList.fileUrl||!dataList.fileName) {
    _this.$Message.error('下载失败，无文件信息。')
  }else{
    _this.$rest.download(`/file/opr/downloadFileByFileId/${dataList.fileUrl}`, 'get' ,undefined,undefined,undefined,'config');
 
  }

};
//签约撤销
const signRevocation = () =>{
  const dataList = _this.voList.getSelectedRow();
  _this.voList.invoke('initSignRevocation',dataList).then(() => {
      _this.$Modal.confirm({
          title: '签约撤销提示',
          content: '请确认是否撤销已选中客户项下合同所属批次内全部合同文件？',
          onOk: () => {
            _this.voList.invoke('recordStatusEffective',dataList).then(() => {
              _this.$Message.success("签约撤销成功")
              _this.voList.refresh()
            }).catch(e=>{
              _this.$Message.error(e.message)
            })

          },
          onCancel: () => {
          }
        });
       }).catch(e=>{
        _this.$Message.error(e.message)
      })
 

};


const refreshSignStatus = () => {
  const dataList = _this.voList.getSelectedRow();
   if(!dataList) {
    _this.$Message.error('请选中一条记录');
    return;
  }
_this.voList
          .invoke("refreshSignStatus", dataList)
          .then((res) => {
            _this.$Message.success(res);
            tableRefresh();
          })
          .catch((e) => {
            console.log("e" + e.message);
            _this.$Message.error(e.message);
          });


}

const deleteSelectedRows = () => {
   const dataList = _this.voList.getSelectedRow();
   if(!dataList) {
    _this.$Message.error('请选中一条记录');
    return;
  }
   _this.voList.invoke('initDeleteCheck',dataList).then(() => {
   _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
        _this.voList.deleteRows([dataList]);
    },
    onCancel: () => {
    }
  });
}).catch(e=>{
     _this.$Message.error(e.message)
})
};

const dataReady = (voList) => {
  // voList.setColumnTemplate('templateCode', (text, record, i) => {
  //     return (
  //         <a onClick={() => openTextTemplateInfo(record)}>{text}</a>
  //     );
  // });
};

const tableRefresh = () => {
  _this.voList.refresh();
};


const render = () => {
  return (
    <div>
      <DataTable
          dataFormId="customer-CreditAuthorizationRecordList"
          formReady={formReady}
          dataReady={dataReady}
          autoScroll={true}
          pageSize={20}
          contextPath={'cust'}
      />
    </div>
     
  )
}
</script>

<style lang="less">

</style>
