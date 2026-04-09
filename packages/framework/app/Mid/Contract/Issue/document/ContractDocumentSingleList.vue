<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import { Modal, rest, Message } from '@amix/components'
import {download} from'@/hooks/useEsignApiHook'
import { useAppStore } from '@/stores/app'
import ContractConfigList from '../ContractConfigList.vue';
import ContractConfigListForIssue from '../ContractConfigListForIssue.vue';
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps({
    contractId: String,
    signStatus: String,
    readOnly: Boolean,
    refreshContractValidDocumentList:Function,
})
let insThis = {}
const state = reactive({})
const store = useAppStore() 

const activeTabId = store.activeTabId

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


const formReady = async (voList) => {
    insThis.voList = voList;
    const buttons = []
    if (!props.readOnly) {
        buttons.push({
            name: '签约方式切换',
            selectBind: true,
            onClick: switchSignMethod
        })
    }
    buttons.push({
        name: '下载',
        selectBind: true,
        onClick: handleDownload
    })
    voList.addButton(buttons)
    insThis.voList.setMergeColumns(['fileGroup'])
    insThis.voList.setMergeColumns(['fileType'])
    insThis.voList.setColumnTemplate("fileName", (text, record, i) => {
        return <a onClick={() => showFile(record)}>{text}</a>;
    });
    insThis.voList.setColFixed(['fileName'],'left')
};

const handleDownload = () => {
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

const switchSignMethod = () => {
    // 签约方式切换方法
    const ids = insThis.voList.getSelectedRows().map(x => x.contractDocumentId)
    insThis.voList.invoke('reserveStatus', { ids }).then(res => { _this.$Message.info('切换成功'); insThis.voList.refresh();props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList() }).catch(err => { _this.$Message.info('切换失败'); console.error(err) })
};

const getShowFileURI = (fileName, fileId) => {
    const fileNameSplits = fileName.split('.')
    const fileType = fileNameSplits.length >= 1 ? fileNameSplits[fileNameSplits.length - 1] : ''
    return _this.$rest.getRequestURL(
        `/contractIssue/showFile/${fileId}/${fileType}`,false,props.contextPath
    );
}

const previewSignature = (record) => {
    const info={
        contractDocumentId: record.contractDocumentId,
        context: props.contextPath,
        isView: true,
        custUpload: 'Y',//自定义上传文件:Y,否则是根据模板生成
        baseFileId: record.lastBaseFileId,
        noMenu:true
    }
    const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
    window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

const handleShowRecord = () => {
}

const handleDelete = (data) => {
    const filteredData=insThis.voList.getData().filter(item=>item.fileGroup === data.fileGroup && item.fileType === data.fileType)
    if(filteredData.length<=0){
        return
    }
    insThis.voList.deleteRows(filteredData)
};

const handleShowSignerList = (record) => {
    openContractConfigModal('修改签约人', 'edit', record, 'edit')
}

const openContractConfigModal = (title, operation, record, type = 'normal') => {
    const selectedRows = insThis.voList.getSelectedRows()
    const contractDocumentId = record?.contractDocumentId || selectedRows[0]?.contractDocumentId
    _this.$openModal(<ContractConfigList contractDocumentId={contractDocumentId} type={type} tableRefresh={tableRefresh} flushSameSignerInfo={true}/>, {
        title,
        defaultButton: true,
        operation,
        refresh: tableRefresh,
        onOk: (modal, component, but) => {
            modal.close()
            //update by ex-changguogen 20241218 不知道怎么加进来的、好像没用
            // component.trainInfoSave((err, value) => {
            //     if (!err) {
            //         modal.close()
            //     } else {
            //         but.setDisabled(false)
            //     }
            // })
        },
        onCancel: (modal, component) => {
        }
    })
}

const showFile = (record) => {
    _this.$previewDocument({ fileId: record.fileId, fileName: record.fileName });
};

const contractConfig = (record) => {
    // 调用了签约方配置方法
    openContractConfigModal2('签约方配置', 'edit', record)
}

const openContractConfigModal2 = (title, operation, record, type = 'normal') => {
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

    insThis.voList = voList;
    insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
        return text === 'Y' ? '是' : '否';
    });
    insThis.voList.setColumnTemplate('thirdComplete', (text, record, i) => {
        return record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
    });
    insThis.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
        return text === 'Y' ? '线上' : '线下';
    });
    insThis.voList.setColumnTemplate('signProgress', (text, record, i) => {
        return record.thirdCompleteCount + '/' + record.thirdSignCount;
    });
    insThis.voList.setColumnTemplate('operation', (text, record, i) => {
        if (record.fileGroup === '交易资料') {
            return (
            !props.readOnly?
            (
                <div>
                    <a onClick={() => contractConfig(record)}>签约方配置</a>
                    <span style="width: 10px; display : inline-block;"></span>
                    <a onClick={() => handleShowSignerList(record)}>修改签约人信息</a>
                    <span style="width: 10px; display : inline-block;"></span>
                    <a onClick={() => previewSignature(record)}>预览签章</a>
                </div>
            ):(<div></div>)
            );
        } else {
            return (
            !props.readOnly?
            (
                <div>
                    <a onClick={() => handleShowSignerList(record)}>修改签约人信息</a>
                    <span style="width: 10px; display : inline-block;"></span>
                    <a onClick={() => previewSignature(record)}>预览签章</a>
                </div>
            ):(<div></div>)
            );
        }
    });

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
};

const tableRefresh = () => {
    insThis.voList.refresh();
    props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
};

defineExpose({tableRefresh,handleDelete})

const render = () => {
    return (<DataTable
        dataFormId="contractissue-ContractDocumentSignleList"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="mid"
        selectionType='multiple'
        showPagination={false}
        params={{
            contractId: props.contractId,
            signStatus: props.signStatus,
            documentType: ['CONTRACT_SIGN_OTHER_B']
        }
        }
        resizable={false}
    />)
}
</script>

<style lang="less"></style>