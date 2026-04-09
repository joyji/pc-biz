<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import {download} from'@/hooks/useEsignApiHook'
import { EsignUpload } from '@amix/components'
import { useAppStore } from '@/stores/app'
import dayjs from "dayjs"; //引入日期格式插件
import ContractConfigListForIssue from '../ContractConfigListForIssue.vue';
import {onUnmounted} from "vue";
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const store = useAppStore()
const activeTabId = store.activeTabId
let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
    contractId: String,
    signStatus: String,
    readOnly: Boolean,
    showSignOrderSelect: {
        type: Boolean,
        default: false,
    },
    contextPath: {
        type: String,
        default: 'mid',
    },
    refreshContractValidDocumentList:Function
})

const state = reactive({})

onMounted(() => {
})

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voList) => {
    insThis.voList = voList;
    if(!props.readOnly){
        insThis.voList.addButton([
            {
              name: "新增",
              type: "primary",
              icon: "Icon-Btn-Add-2",
              onClick: addContractFileMethod,
            },
            {
              selectBind: true,
              name: "签约方式切换",
              type: "primary",
              onClick: switchSignMethod,
            }
        ]);
    }
    insThis.voList.addButton([
        {
          selectBind: true,
          name: "下载",
          type: "primary",
          onClick: downloadMethod,
        }
    ]);
    if(!props.readOnly){
        insThis.voList.addButton([
            //UI要求，删除按钮放到最后
            {
                selectBind: true,
                name: "删除",
                onClick: deleteMethod,
            },
        ]);
        if(props.showSignOrderSelect){
            const onSignOrderChange = (record,val) =>{
                _this.$rest.post('/contract/eSign/document/updateSignOrder', { contextPath: props.contextPath, contractDocumentId: record.contractDocumentId, signOrder: val },undefined,"mid")
                .then(res=>{_this.$Message.info('修改签约顺序成功');insThis.voList.refresh();props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()})
                .catch(err=>_this.$Message.error('修改签约顺序失败: '+err.message))
            }
            insThis.voList.setColumnTemplate('signOrder',(dictName, record, index, element) => {
                return (
                    <a-select v-model:value={record.signOrder} style="width: 160px;" onChange={(val)=>onSignOrderChange(record,val)}>
                        {
                            Array.from({length: 10}, (value,index)=>index + 1).map(index=><a-select-option value={index}>{index}</a-select-option>)
                        }
                    </a-select>
                )
            })
        }
    }
    insThis.voList.setMergeColumns(['tplSubclass'])
    insThis.voList.setMergeColumns(['tplName'])
    insThis.voList.setColumnTemplate("fileName", (text, record, i) => {
        return <a onClick={() => showFile(record)}>{text}</a>;
    });
    insThis.voList.setColFixed(['fileName'],'left')
};

const showFile = (record) => {
    _this.$previewDocument({ fileId: record.fileId, fileName: record.fileName });
};

const addContractFileMethod = () => {
    // 新增方法
    // 新增合同文件
    openInfoModal("新增合同文件", "add");
};
const deleteMethod = () => {

  const row = insThis.voList.getSelectedRows();
  _this.$openLoading()
  insThis.voList.invoke('oneClickDeleteCheck', { data: row }).then((res) => {
    debugger
    if (res !== "") {
      _this.$Modal.confirm({
        title: "提交确认",
        content: res,
        onOk: () => {
          insThis.voList.deleteRows(row).then(res=>{
            props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
          })
          _this.$closeLoading()
        },
        onCancel: () => {_this.$closeLoading()},
      });
    }else{
      insThis.voList.deleteRows(row).then(res=>{
        props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
      })
      _this.$closeLoading()
    }
  }).catch(e => {
    _this.$closeLoading()
    _this.$Message.error(e.message);
  });
};
const switchSignMethod = () => {
    // 签约方式切换方法
    const ids = insThis.voList.getSelectedRows().map(x => x.contractDocumentId)
    insThis.voList.invoke('reserveStatus', { ids }).then(res => { _this.$Message.info('切换成功'); insThis.voList.refresh();props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()}).catch(err => { _this.$Message.info('切换失败'); console.error(err) })
};
const downloadMethod = () => {
    const selectedRows = insThis.voList.getSelectedRows();
    if (selectedRows.length <= 1) {
        selectedRows.map(item => { _this.$rest.download('/esign/download/' + item.lastBaseFileId, 'get', {},undefined, 'default', 'mid') });
    } else {
        _this.$rest.get('/contractIssue/info/contract', { contractApplyId: props.contractId },undefined,"mid")
            .then(res => {
                let fileIdList = [];
                selectedRows.forEach((item, index) => {
                    if (item.fileId) {
                        fileIdList.push(item.fileId);
                    }
                })
                download(_this, fileIdList, (res?.data?.custName || '为获取到承租人名称') + '.zip', selectedRows[0].lastFileName);
            }).catch(err => _this.$Message.error(err?.message))
    }
};
const handleSignerInfo = (record) => {
    openContractConfigModal('修改签约人', 'edit', record, 'edit')
}
const contractConfig = (record) => {
    // 调用了签约方配置方法
    openContractConfigModal('签约方配置', 'edit', record)
}
const previewSignature = (record) => {
    let extParam = {}
    if (record.isManualUpload === 'N') {
        const fileNameSplit = record.fileName?.split('.') || []
        const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
        const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, props.contextPath);
        extParam = { pdfUrl }
    } else {
        extParam = { baseFileId: record.lastBaseFileId }
    }
    const info={
        contractDocumentId: record.contractDocumentId,     
        context: props.contextPath,
        isView: true,
        custUpload: record.isManualUpload,//自定义上传文件:Y,否则是根据模板生成
        ...extParam,
        noMenu:true
    }
    const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
    window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}
const openInfoModal = (title, operation) => {
    const selectedRows = insThis.voList.getSelectedRows();
    const userId = selectedRows[0] && selectedRows[0].userId;
    const esignUploadRef = ref(null)
    _this.$openModal(<EsignUpload param={{ applyId: props.contractId }} actionUrl={'/contractIssue/contractData/uploadFile'} 
        context={ props.contextPath } disableOnlineSigning={false} showBeforeRent={false} ref={esignUploadRef} saveCallBack={tableRefresh}
        accept={['.pdf','.doc','.docx']}
        />, {
        title,
        defaultButton: true,
        width: '480px',
        operation,
        userId: operation === "edit" ? userId : null,
        refresh: tableRefresh,
        onOk: (modal, component, but) => {
            esignUploadRef.value.uploadFile();
            modal.close()
            props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
        },
        onCancel: (modal, component) => { },
    });
};
const openContractConfigModal = (title, operation, record, type = 'normal') => {
    const selectedRows = insThis.voList.getSelectedRows()
    const contractDocumentId = record?.contractDocumentId || selectedRows[0]?.contractDocumentId
    _this.$openModal(<ContractConfigListForIssue dataType="issue" contractDocumentId={contractDocumentId} contractApplyId={props.contractId} type={type} fileId={record.fileId} fileName={record.fileName} baseFileId={record.lastBaseFileId} isManualUpload={record.isManualUpload||'N'} tableRefresh={tableRefresh} flushSameSignerInfo={true} />, {
        title,
        defaultButton: true,
        operation,
        getContainer: () => document.getElementById(activeTabId),
        refresh: tableRefresh,
        onOk: (modal, component, but) => {
            modal.close()
        },
        onCancel: (modal, component) => {
        }
    })
}

const dataReady = (voList) => {
    insThis.voList = voList;
    let data = insThis.voList.getData()
    //签约状态
    insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
        let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning);
        return h("div", { class: "signStatus", innerHTML: vhtml });
    });
    //签署方概览
    insThis.voList.setColumnTemplate("signAs", (text, record, i) => {
        let vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
        return h("div", { class: "signAs", innerHTML: vhtml });
    });
    //签约人
    insThis.voList.setColumnTemplate("signerName", (text, record, i) => {
        let vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
        return h("div", { class: "signAs", innerHTML: vhtml });
    });
    //签约人手机号
    insThis.voList.setColumnTemplate("signerPhone", (text, record, i) => {
        let vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); //Y :手机号脱敏，N：不脱敏
        return h("div", { class: "signAs", innerHTML: vhtml });
    });
    //创建时间 
    insThis.voList.setColumnTemplate("createdTime", (text, record, i) =>
        dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
    );
  insThis.voList.setColumnTemplate("operation", (text, record, i) => {
    // 线下文件 或者 线上且为决议类文件时允许进行签约方配置
    //需求文档要求：手动上传的预览签章不显示  #IKZB【合同出具】合同资料自动生成的显示了预览签章按钮
    //20241218需求要求: 如果没有配置签约人、修改签约人信息按钮也不显示
    //20241231 测试要求预览签章的先放开、等她们测完位置再改回来
    return (
        !props.readOnly?
        (
            <div>
                {
                    (record.signAsList || []).length>0 ?
                    <>
                    <a onClick={() => handleSignerInfo(record)}>修改签约人信息</a>
                    </> : null
                }
                {(record.isManualUpload === 'Y') || ( record.isManualUpload === 'N' && (record.hasResolutionSigner || '') === 'Y' ) ?
                    <>
                    <span style="width: 10px; display : inline-block;"></span>
                    <a onClick={() => contractConfig(record)}>签约方配置</a>
                    </>:null
                }
                {
                    true ?
                    <>
                        <span style="width: 10px; display : inline-block;"></span>
                        <a onClick={() => previewSignature(record)}>预览签章</a>
                    </> : null
                }
            </div>
        ):(<div></div>)
    );
  });

  insThis.voList.setColFixed("operation", "right");
};

const tableRefresh = () => {
  insThis.voList.refresh();
  refreshContractValidDocumentList()
};
const refreshContractValidDocumentList = () =>{
props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
}
defineExpose({ tableRefresh })

const render = () => {
    return (<DataTable
        dataFormId="contractissue-ContractDocumentList"
        contextPath= {props.contextPath}
        formReady={formReady}
        dataReady={dataReady}
        selectionType='multiple'
        showPagination={false}
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
            contractId: props.contractId,
            signStatus: props.signStatus,
            documentType: ['CONTRACT_SIGN_MAIN_B']
        }}
        pageSize={0}
        resizable={false}
    />)
}
</script>

<style lang="less">
@import url(../../../../../src/style/esign.less);
</style>