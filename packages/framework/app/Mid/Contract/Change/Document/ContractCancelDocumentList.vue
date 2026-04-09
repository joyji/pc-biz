<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件

import { EsignRecordList, EsignUpload, ContractPartyList, Tabs } from '@amix/components'
import { useAppStore } from '@/stores/app'
import { h } from 'vue';
import { Modal, rest, Message } from '@amix/components/src/index'
import CancelSignerList from  './CancelSignerList.vue';
import ContractDocumentList from  './ContractDocumentList.vue';
import {refreshSignStatus} from "@/hooks/useEsignApiHook";
import {openDetector} from "@/pages/detectprocessor";

const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  taskDefKey: String,
  refreshValidDocument: Function,
  readOnly:Boolean,
})

const state = reactive({
  activeTabKey: 'Tab1',
  cancelDocument:false,
})

onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;

  if (state.activeTabKey == 'Tab1' && !props.readOnly) {
    if(state.cancelDocument){ 
      voList.addButton([
        {
          name: '刷新签约状态',
          selectBind: true,
          onClick: refreshEsignStatus
        },
        {
          name: '下载',
          selectBind: true,
          onClick: download
        }])
    }else{
      voList.addButton([
        {
          name: '新增',
          type:'primary',
          onClick: handleAdd
        },{
          name: '删除',
          selectBind: true,
          type:'primary',
          onClick: handleDelete
        },{
          name: '刷新签约状态',
          selectBind: true,
          type:'primary',
          onClick: refreshEsignStatus
        },{
          name: '下载',
          selectBind: true,
          onClick: download
        }]
      )
    }
  }
  voList.setColFixed(['fileName'],'left')
};

const styleObj = { display: 'block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const dataReady = (voList) => {
  _this.voList = voList;
  //取字典数据
  let signStatusDic = _this.voList.getColumnDict("signStatus");
  let onlineSigningDic = _this.voList.getColumnDict('onlineSigning');

  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return <div>
      <a onClick={() => handleShowRecord(record)}>操作记录</a>
    </div>
  });

  //#region 字段格式化
  //签约方式
  _this.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    if(!onlineSigningDic || onlineSigningDic.length==0) return '-';
    let vhtml=useFmtOnlineSigning(record.onlineSigning, onlineSigningDic, 'N');
    return h("div", { class: "onlineSigning", id:record.contractDocumentId, innerHTML: vhtml });;
  });
  _this.voList.setColumnWidth(['fileName','lastFileName'],'200px');
  //原始文件
  _this.voList.setColumnTemplate('fileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};

    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF(record.fileName, record.fileId) }}>{text}</a>
        </AutoTooltip>
    );
  });

  //最新文件
  _this.voList.setColumnTemplate('lastFileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};

    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF(record.lastFileName, record.lastFileId) }}>
            {text}
          </a>
        </AutoTooltip>
    );
  });

  //签约状态
  _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
    if(!signStatusDic || signStatusDic.length==0) return '-'
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });

  // 是否发起撤销
  _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  _this.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
  });
  //签署进度
  _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.totalSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
    let vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", { class: "signProgress", innerHTML: vhtml });
  });
  //签署方概览
  _this.voList.setColumnTemplate("signAs", (text, record, i) => {
    let vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //签约人
  _this.voList.setColumnTemplate("signerName", (text, record, i) => {
    let vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //签约人手机号
  _this.voList.setColumnTemplate("signerPhone", (text, record, i) => {
    let vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); //Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //创建时间 
  _this.voList.setColumnTemplate("createdTime", (text, record, i) =>
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );
  //#endregion

  _this.voList.setColFixed(["operation"], "right");
};

const handleAdd = () => {
  _this.$openModal(<ContractDocumentList contractId = {props.contractId}/>, {
    title: '选择文件',
    width:'80%',
    defaultButton: true,
    onOk: (documentModal, component, btn) => {
      const row = component.getSelectedRow()
      if (!row) {
        _this.$Message.warn("请至少选择一条！");
        return;
      }
      _this.$rest.post('/esign/getSignBatchCount/' + row.contractDocumentId, {},undefined,"mid").then(res => {
        if (res) {
          _this.$Modal.confirm({
            title: '提示',
            content: '将文件所属批次内[' + res.data + ']个文件全部选择，是否确认？',
            onOk: () => {
              _this.$rest.post('/esign/addPendingCancel/' + row.contractDocumentId, {},undefined,"mid").then(res => {
                if (res) {
                  documentModal.close();
                  tableRefresh();
                  props.refreshValidDocument();
                  Message.info("操作成功！")
                } else {
                  Message.error(res.msg)
                }
              }).catch(error => {
                // 处理异常
                console.log(error);
                Message.error(error.message)
              })
            }
          });
        } else {
          Message.error(res.msg)
        }
      }).catch(error => {
        // 处理异常
        console.log(error);
        Message.error(error.message)
      })
    }
  });
}

const handleDelete = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length != 1) {
    Message.warn('请选择一条数据');
    return;
  }
  const row = rows[0];
  _this.$rest.post('/esign/getSignBatchCount/' + row.contractDocumentId, {},undefined,"mid").then(res => {
    if (res) {
      _this.$Modal.confirm({
        title: '提示',
        content: '将文件所属批次内[' + res.data + ']个文件全部选择，是否确认？',
        onOk: () => {
          _this.$rest.post('/esign/deletedPendingCancel/' + row.contractDocumentId, {},undefined,"mid").then(res => {
            if (res) {
              tableRefresh();
              props.refreshValidDocument();
              Message.info("操作成功！")
            } else {
              Message.error(res.msg)
            }
          }).catch(error => {
            // 处理异常
            console.log(error);
            Message.error(error.message)
          })
        }
      });
    } else {
      Message.error(res.msg)
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    Message.error(error.message)
  })
}

//刷新签约状态
const refreshEsignStatus = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length != 1) {
    Message.warn('请选择一条数据');
    return;
  }
  refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

//下载
const download = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length > 1) {
    const fileIds = selectedRows.map((row) => row.lastFileId)
    const params = {
      fileIds
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    return;
  }
  _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows[0].lastFileId}`, 'get' ,{},{},{},'config');
}

const previewPDF = (fileName, fileId) => {
  _this.$previewDocument({fileId:fileId,fileName:fileName});
}

//操作记录
const handleShowRecord = (record) => {
  let dataFormId = "esign-ESignRecordList";
  _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId} />, {
    contractDocumentId: record.contractDocumentId,
    title: '操作记录',
    width: '88%',
    defaultButton: false
  })
}

const tableRefresh = () => {
  _this.voList.refresh();
};

const onTabChange = (key) => {
  state.activeTabKey = key
}

const refreshCancelDocument = (value) => {
  state.cancelDocument = value==='WholeChange'
  _this.voList.refresh();
};

const render = () => {
  return (
    <div class={`${_prefix}-custTable`}>

      <div class={`${_prefix}-custTabs`} >
        <div class={`${_prefix}-tabBox`}>
          <span class={state.activeTabKey == 'Tab1' ? 'active' : ''} onClick={() => onTabChange('Tab1')}>文件视角</span>
          <span class={state.activeTabKey == 'Tab2' ? 'active' : ''} onClick={() => onTabChange('Tab2')}>签署方视角</span>
        </div>
      </div>
      {state.activeTabKey == 'Tab1' ?
        <DataTable
          dataFormId="contractchange-ContractCancelDocumentList"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="mid"
          selectionType='multiple'
          params={{
            contractId: props.contractId
          }}
        />
        :
        <CancelSignerList objectId={props.contractId} objectType={"CONTRACT"} dataSource={'main'} style={{ paddingTop: '45px' }}></CancelSignerList>
      }
    </div>
  )
}
defineExpose({
  refreshCancelDocument
})
</script>
<style lang="less">

@import url(../../../../../src/style/esign.less);

.ant-upload{
  span{
    font-size: 13px !important;
  }
}

</style>