<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import { refreshSignStatus, revockEsign, download } from '@/hooks/useEsignApiHook'
import { EsignRecordList, EsignUpload, ContractPartyList } from '@amix/components'
import { useAppStore } from '@/stores/app'
import dayjs from "dayjs"; //引入日期格式插件
import ContractConfigList from '../../Mid/Contract/Issue/ContractConfigList.vue';

const store = useAppStore()

const activeTabId = store.activeTabId


let _this = getCurrentInstance().proxy;
const props = defineProps({
    actionId: String,
    applyId: String,
    readOnly: Boolean,
    onChangeContract: Function
})

const state = reactive({})

const formReady = (voList) => {
    _this.voList = voList;
    //新增、删除、刷新、推送签约、签约撤销、修改签约人、视角切换,放到列表上方；具体文件名称链接、签约方式、签约方配置、预览签约、操作记录按钮，在下面列表中。“
    // 发起岗
    if (!props.readOnly) {
        voList.addButton([{
            name: '新增',
            type: "primary",
            onClick: handleUpload
        }, {
            name: '删除',
            type: "primary",
            selectBind: true,
            onClick: handleDelete
        }, {
            name: "签约方式切换",
            type: "primary",
            selectBind: true,
            onClick: switchSignMethod,
        }, {
            name: '推送签约',
            selectBind: true,
            type: "primary",
            title: '将选择文件对应的包全部推送',
            onClick: handlePushEsign
        }, {
            name: '签约撤销',
            selectBind: true,
            type: "primary",
            title: '将选择文件对应的包全部撤销',
            onClick: handleRevockEsign
        }, {
            name: '刷新签约状态',
            selectBind: true,
            type: "primary",
            onClick: handlerRefresh
        }, {
            name: '签约人信息修改',
            selectBind: true,
            type: "primary",
            onClick: handleModifyContractor
        }, {
            name: '下载',
            selectBind: true,
            type: "primary",
            onClick: handleDownload
        }]
        )
    } else {
        voList.addButton([{
            name: '下载',
            selectBind: true,
            onClick: handleDownload
        }]
        )
    }

    _this.voList.setColFixed("operation", "right");
};


/** 新增 */
const handleUpload = () => {
    const esignUploadRef = ref(null)
    _this.$openModal(<EsignUpload
        param={{ actionId: props.actionId }}
        actionUrl={'/payment/contractData/uploadFile'}
        context={'after'}
        disableOnlineSigning={false}
        showBeforeRent={false}
        disableSortOrder={false}
        ref={esignUploadRef}
        saveCallBack={tableRefresh}
        accept={['.pdf','.doc','.docx']}
    />, {
        title: '新增合同文件',
        defaultButton: true,
        width: '480px',
        operation: 'add',
        userId: null,
        refresh: tableRefresh,
        onOk: (modal, component, but) => {
            esignUploadRef.value.uploadFile();
            modal.close()
        },
        onCancel: (modal, component) => { },
    });
}
/** 删除 */
const handleDelete = () => {
    const selectedRows = _this.voList.getSelectedRows();

    let checkStatus = selectedRows.some(item => item.signStatus !== 'INIT' && item.signStatus !== 'CANCELED' && item.signStatus !== 'FAILED');
    if (checkStatus) {
        _this.$Message.error('仅可对签约状态为待推送/推送失败/已撤销的记录进行操作!');
        return;
    }

    _this.$Modal.confirm({
        title: '删除确认',
        content: '您确定删除吗？删除后数据不可恢复！',
        onOk: () => {
            _this.voList.deleteRows(selectedRows).then(res => {
                _this.voList.refresh();
            });
        }
    });
}
/** 签约方式切换 */
const switchSignMethod = () => {
    // 签约方式切换方法
    const rows = _this.voList.getSelectedRows().filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING')
    if (rows && rows.length > 0) {
        _this.$Message.error('签约中、已签约、撤销中的合同文本无法切换签约方式！');
        return;
    }

    const ids = _this.voList.getSelectedRows().map(x => x.contractDocumentId)
    _this.voList.invoke('reserveStatus', { ids }).then(res => {
        _this.$Message.info('切换成功');
        _this.voList.refresh()
    }).catch(err => {
        _this.$Message.info('切换失败');
    })
}
/** 下载 */
const handleDownload = () => {
    const selectedRows = _this.voList.getSelectedRows();
    let fileIdList = [];
    selectedRows.forEach((item, index) => {
        if (item.fileId) {
            fileIdList.push(item.fileId);
        }
    })
    download(_this, fileIdList, '账号变更确认函.zip', selectedRows[0].lastFileName);
}
/** 刷新签约状态 */
const handlerRefresh = () => {
    const rows = _this.voList.getSelectedRows();

    const noOnlineSignings = rows.filter(item => item.onlineSigning === 'N')
    if (noOnlineSignings && noOnlineSignings.length > 0) {
        _this.$Message.error('仅可操作线上签约文件！');
        return;
    }
    const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
    if (signOrders && signOrders.length > 1) {
        _this.$Message.error('仅可选择同一签约顺序文件！');
        return;
    }

    refreshSignStatus(_this, rows[0].contractDocumentId, rows[0].signStatus, tableRefresh);
}
/** 推送签约 */
const handlePushEsign = () => {
    const rows = _this.voList.getSelectedRows();

    const noOnlineSignings = rows.filter(item => item.onlineSigning === 'N')
    if (noOnlineSignings && noOnlineSignings.length > 0) {
        _this.$Message.error('仅可操作线上签约文件！');
        return;
    }

    const noCanditions = rows.filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING')
    if (noCanditions && noCanditions.length > 0) {
        _this.$Message.error('仅可操作待推送、已撤销、推送失败文件！');
        return;
    }

    const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
    if (signOrders && signOrders.length > 1) {
        _this.$Message.error('仅可选择同一签约顺序文件！');
        return;
    }

    const row = rows[0];
    _this.$rest.post('/esign/getSignBatchCount/' + row.contractDocumentId, {}, undefined, "mid").then(res => {
        if (res) {
            _this.$Modal.confirm({
                title: '提示',
                content: '将文件所属批次内[' + res.data + ']个文件全部推送签约，是否确认？',
                onOk: () => {
                    _this.$rest.post(`/payment/pushSign/${props.applyId}/${row.signOrder}`, {}, {}, 'after').then(res1 => {
                        if (res1.code === '00000000') {
                            _this.$Message.success('推送签约成功！');
                        } else {
                            _this.$Message.error(res1.msg)
                        }
                        tableRefresh();
                    }).catch(error => {
                        _this.$Message.error(error.message);
                        tableRefresh();
                    })
                }
            });
        } else {
            _this.$Message.error(res.msg)
        }
    }).catch(error => {
        // 处理异常
        _this.$Message.error(error.message || error);
    })
}

/** 签约撤销 */
const handleRevockEsign = () => {
    const rows = _this.voList.getSelectedRows();

    const noOnlineSignings = rows.filter(item => item.onlineSigning === 'N')
    if (noOnlineSignings && noOnlineSignings.length > 0) {
        _this.$Message.error('仅可操作线上签约文件！');
        return;
    }

    const noCanditions = rows.filter(item => item.signStatus === 'INIT' || item.signStatus === 'FAILED' || item.signStatus === 'RECALLING' || item.signStatus === 'CANCELED')
    if (noCanditions && noCanditions.length > 0) {
        _this.$Message.error('仅可操作签约中、签约完成文件！');
        return;
    }

    const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
    if (signOrders && signOrders.length > 1) {
        _this.$Message.error('仅可选择同一签约顺序文件！');
        return;
    }

    const selectedRow = rows[0];
    if (selectedRow.signStatus === 'SIGNING' || selectedRow.signStatus === 'SIGN_COMPLETE') {
        revockEsign(_this, selectedRow.contractDocumentId, selectedRow.signStatus, () => {
            //发送撤销短信
            _this.$rest.post(`/payment/revockEsignCallBack/${props.applyId}/${selectedRow.signOrder}`, {}, {}, 'after').then(res1 => {
                if (res1.code === '00000000') {
                    tableRefresh();
                } else {
                    _this.$Message.error(res1.msg);
                }
            }).catch(error => {
                _this.$Message.error(error.message);
            })
        });
    }
}
/** 修改签约人 */
const handleModifyContractor = () => {
    const rows = _this.voList.getSelectedRows();
    const row = rows[0];
    if (rows.length > 1) {
        _this.$Message.error('最多选中一条记录！');
        return;
    }

    const signing = rows.some(item => item.signStatus === "SIGNING");
    if (signing) {
        _this.$Message.error('签约中的文件不允许修改签约人!');
        return;
    }

    const signComplete = rows.some(item => item.signStatus === "SIGN_COMPLETE");
    if (signComplete) {
        _this.$Message.error('已签约的文件不允许修改签约人!');
        return;
    }

    const canceled = rows.some(item => item.signStatus === "CANCELED");
    if (canceled) {
        _this.$Message.error('已撤销的文件不允许修改签约人!');
        return;
    }

    const recalling = rows.some(item => item.signStatus === "RECALLING");
    if (recalling) {
        _this.$Message.error('撤销中的文件不允许修改签约人!');
        return;
    }

    _this.$openModal(<ContractConfigList contractDocumentId={rows[0].contractDocumentId} type={'edit'} tableRefresh={tableRefresh} flushSameSignerInfo={true}></ContractConfigList>, {
        title: '修改签约人',
        width: '80%',
        defaultButton: true,
        onOk(modal, component, button) {
            modal.close()
        }
    })
}


const styleObj = { display: 'block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const dataReady = (voList) => {
    _this.voList = voList;
    let signStatusDic = _this.voList.getColumnDict("signStatus");

    //#region 字段格式化

    _this.voList.setColumnWidth(['fileName','lastFileName'],'200px');

    //原始文件
    _this.voList.setColumnTemplate('fileName', (text, record, i, e) => {
        let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
        style = { ...styleObj, ...style };
        return (
            <AutoTooltip title={text}>
                <a style={style} onClick={() => { previewPDF('在线查看', record.baseFileId) }}>{text}</a>
            </AutoTooltip>
        );
    });

    //最新文件
    _this.voList.setColumnTemplate('lastFileName', (text, record, i, e) => {
        let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
        style = { ...styleObj, ...style };
        return (
            <AutoTooltip title={text}>
                <a style={style} onClick={() => { previewPDF('在线查看', record.lastBaseFileId) }}>
                    {text}
                </a>
            </AutoTooltip>
        );
    });

    //签约状态
    _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
        let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
        let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
        return h("div", { class: "signStatus", innerHTML: vhtml });
    });
    // 是否发起过撤销
    _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
        let val = text === 'Y' ? '是' : '否';
        return h("div", { class: text === 'Y' ? "highLightCell" : '', innerText: val });
    });
    // 客商是否签毕
    _this.voList.setColumnTemplate('signComplete', (text, record, i) => {
        return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
    });
    //签署进度
    _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
        let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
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

    if (!props.readOnly) {
        _this.voList.setColumnTemplate('operation', (text, record, i) => {
            const canUpload = record.signStatus === 'SIGNING' || record.signStatus === 'SIGN_COMPLETE' || record.signStatus === 'RECALLING';
            return (<div>
                {record.onlineSigning === 'Y' ? <div><a onClick={() => handleShowSignerList(record)}>签约方配置</a><br /></div> : null}
                {record.onlineSigning === 'Y' ? <div><a onClick={() => previewEsignPosition(record)}>预览签章</a><br /></div> : null}
                <a onClick={() => handleShowRecord(record)}>操作记录</a><br />
                {record.onlineSigning === 'N' && !canUpload &&
                    <Upload
                        classType={'link'}
                        action={`/payment/uploadSignedFileForOffline/${record.contractDocumentId}`}
                        onChange={onChangeUploadFile}
                        name="上传"
                    ></Upload>}
            </div>);
        });
    } else {
        _this.voList.setColumnVisible('operation', false);
    }

    //若合同清单中存在除了签约状态为“待推送“/”推送失败/已撤销“外的其他状态时，"是否签署变更账号协议"不可改。
    const datArr = _this.voList.getData();
    if (datArr && datArr.length > 0) {
        const noCanditions = datArr.filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING');
        if (noCanditions && noCanditions.length > 0) {
            props.onChangeContract && props.onChangeContract('3');
        } else {
            props.onChangeContract && props.onChangeContract('2');
        }
    } else {
        props.onChangeContract && props.onChangeContract('1');
    }

};
const onChangeUploadFile = (fileStatus, data) => {
    if (fileStatus === 'done') {
        _this.$Message.info('上传成功');
        _this.voList.refresh();
    } else if (fileStatus !== 'uploading') {
        _this.$Message.error('上传失败');
    }
}

/** 附件预览 */
const previewPDF = (title, baseFileId) => {
    //框架的预览方式
    const pdfUrl = _this.$rest.getRequestURL(`/esign/download/${baseFileId}`, false, 'mid');
    _this.$flexTabs.open(title, "ShowCase/Office/PDFViewerCase", { url: pdfUrl })
}


let partyListModal = null;//签约方弹层对象
const closeSelf = () => {
    if (partyListModal) {
        partyListModal.close();
    }
}
/** 配置方 */
const handleShowSignerList = (record) => {
    // 调用了签约方配置方法
    let hasCanceled = false;
    let contractId = '';
    partyListModal = _this.$openModal(
        <ContractPartyList
            contractDocumentId={record.contractDocumentId}
            baseFileId={record.baseFileId}
            dataFormId='esign-ESignSignatoryConfigList'
            contractId={contractId}
            closeCallBack={closeSelf} />, {
        title: '签约方配置',
        width: '88%',
        defaultButton: false,
        getContainer: () => document.getElementById(activeTabId),
        footer: [
            <Button key="cancel" disabled={false} loading={false} onClick={() => {
                checkOrganizeStampType(record, () => {
                    hasCanceled = true;
                    partyListModal && partyListModal.close();
                    _this.voList.refresh();
                });
            }}
            >关闭</Button>
        ],
        onCancel(a, b) {
            if (hasCanceled) return;
            hasCanceled = true;
            // 处理取消按钮的点击事件
            partyListModal && partyListModal.close();
            _this.voList.refresh();
        }
    })
}
const previewEsignPosition = (record) => {
    let extParam = {}
    let isCustUpload='';
    //根据合同模板生成的文件
    if(record.createdBy=='系统'){
        isCustUpload='N';
        const fileNameSplit = record.fileName?.split('.') || []
        const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
        const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
        extParam = {pdfUrl}
    }else{//手动上传的文件
        isCustUpload='Y';
        extParam={baseFileId:record.baseFileId}
    }
    const info = {
        ...extParam,
        contractDocumentId: record.contractDocumentId,//合同ID       
        context: 'mid',
        isView: true,//预览
        custUpload: isCustUpload,//自定义上传文件
        noMenu:true
    }
    // 调用了预览签章方法
    const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
    window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

//检查是否存在企业签章
const checkOrganizeStampType = (record, callback) => {
    _this.$rest.post('/esign/checkOrganizeStampType/' + record.contractDocumentId, {}, {}, 'mid').then(res => {
        if (res) {
            if (res.data) {
                callback(record);
            } else {
                _this.$Message.error(res.msg);
                return;
            }
        } else {
            _this.$Message.error('查询数据发生错误')
        }
    }).catch(error => {
        console.log(error.message);
        // 处理异常
        _this.$Message.error('查询数据发生错误')
    })
}

/** 操作记录 */
const handleShowRecord = (record) => {
    let dataFormId = "esign-ESignRecordList";
    _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId} />, {
        contractDocumentId: record.contractDocumentId,
        title: '操作记录',
        width: '88%',
        defaultButton: false
    })
}

//-----------------------提供的对外接口-------------------------
const tableRefresh = () => {
    _this.voList.refresh();
};

const getAllData = () => {
    return _this.voList.getData();
}

const render = () => {
    return (
        <DataTable
            dataFormId="esign-PaymentContractDocumentList"
            contextPath={'mid'}
            formReady={formReady}
            dataReady={dataReady}
            selectionType='multiple'
            showPagination={false}
            reading={props.readOnly}
            saveMessageEnable={false}
            params={{
                objectId: props.applyId,
            }}
            pageSize={0}
        />
    )
}
defineExpose({
    tableRefresh,
    getAllData
})
</script>
<style lang="less">
@import url(../../../src/style/esign.less);
</style>