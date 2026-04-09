<!-- 客户手机号变更基本合同列表 -->
<script lang="jsx" setup>

import {DataTable, EsignRecordList} from "@amix/components"

import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import {download} from "@/lib/rest";
import ContractConfigList from '../../../Mid/Contract/Issue/ContractConfigList.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
    param: Object,
    basicInfoRef: Object,
    readOnly: Boolean
})

const formReady = (volist) => {
    _this.volist = volist;
    if (!props.readOnly) {
        _this.volist.addButton([
            {
                name: '生成合同',
                type: 'primary',
                onClick: generateContract
            },
            {
                name: '推送签约',
                type: 'primary',
                onClick: sendSign
            },
            {
                name: '签约撤销',
                type: 'primary',
                onClick: retrieveSign
            },
            {
                name: '删除',
                type: 'primary',
                onClick: deleteRow
            },
            {
                name: '下载',
                type: 'primary',
                onClick: downloadDoc
            },
        ])
    } else {
        _this.volist.addButton([
            {
                name: '下载',
                type: 'primary',
                onClick: downloadDoc
            },
        ])
    }


    _this.volist.setColumnTemplate("signSummary", (text, record, i) => {
        let vhtml = useFmtSignAsStatus(text, 'Y');
        return h("div", { class: "signAs", innerHTML: vhtml });
    });
    _this.volist.setColumnTemplate("signBody", (text, record, i) => {
        let vhtml = useFmtSignerName(text, 'Y');
        return h("div", { class: "signAs", innerHTML: vhtml });
    });
    _this.volist.setColumnTemplate("signPhone", (text, record, i) => {
        let vhtml = useFmtSignerPhone(text, 'Y', null, 'N');
        return h("div", { class: "signAs", innerHTML: vhtml });
    });


    _this.volist.setColumnTemplate('operate', (text, record) => {

        if (props.readOnly) {
            return <div style={{display: "grid"}}>
                <span style="width: 10px; display : inline-block;"></span>
                <a onClick={() => handleShowRecord(record)}>
                    操作记录
                </a>
                <span style="width: 10px; display : inline-block;"></span>
                <a onClick={() => previewEsignPosition(record)}>
                预览签章
            </a>
            </div>
        }

        return <div style={{display: "grid"}}>
            <a onClick={() => handleModifyContractor(record)}>
                修改签约人信息
            </a>
            <span style="width: 10px; display : inline-block;"></span>
            <span style="width: 10px; display : inline-block;"></span>
            <a onClick={() => previewEsignPosition(record)}>
                预览签章
            </a>
            <span style="width: 10px; display : inline-block;"></span>
            <a onClick={() => handleShowRecord(record)}>
                操作记录
            </a>
        </div>
    });

    _this.volist.setColumnTemplate('docName', (text, record) => {
        return (
            <a onClick={() => preview(record['docId'], text)}>{text}</a>
        )
    })

    _this.volist.setColumnTemplate('originDocName', (text, record) => {
        return (
            <a onClick={() => preview(record['originDocId'], text)}>{text}</a>
        )
    })
}

const preview = (fileId, fileName) => {
  _this.$previewDocument({fileId,fileName})

    // const fileUrl = _this.$rest.getRequestURL(
    //     `/file/opr/showFile/${fileId}`, {}, 'config'
    // );
    // _this.$flexTabs.open(
    //     `在线预览-${fileName}`,
    //     `ShowCase/Office/PDFViewerCase`,
    //     {
    //         url: fileUrl,
    //         fileName: `${fileName}`,
    //     }
    // );
}

const generateContract = () => {

    const { basicInfoRef } = props;
    const {$Message, volist, $rest} = _this;

    const data = volist.getData();
    if (data && data.length > 0) {
        $Message.error(`${data[0].docName}已存在,无需重复生成`);
        return;
    }

    $rest.post('/cust/phone/change/generate/contract', basicInfoRef && basicInfoRef.getBasicData())
        .then(res => {
            if (res.code === '00000000') {
                $Message.success('合同生成成功');
            } else {
                $Message.error('生成合同失败,' + res.msg);
            }
            volist.refresh();
        }).catch(ex => {
            $Message.error(ex.message);
    })

}

const sendSign = () => {
    const dataList = _this.volist.getData();
    if (dataList.length < 1) {
        _this.$Message.error("请选中一条记录");
        return;
    }
    const data = dataList[0]
    const {signStatus} = data;
    if (signStatus !== 'INIT' && signStatus !== 'CANCELED' && signStatus !== 'FAILED') {
        _this.$Message.error('只能推送签约状态为待推送/已撤销/推送失败的合同')
        return;
    }

    _this.$rest.post('/cust/phone/change/send/sign', data)
        .then(res => {
            if (res.code === '00000000' && res?.data?.result) {
                _this.$Message.success('推送签约成功');
                //发送短信
                _this.$rest.post(`/sms/sendMsg`, {applyId : props.param.applyId,dictCode:'050517',flag:'send'})
                        .then(res => {
                          if (res) {
                            //   _this.Message.success(langData.base.appframe.common.saveSuccess) // 请求成功提示
                          } else {
                              _this.Message.error(langData.base.appframe.common.saveFailed) // 请求失败提示
                          }
                        })
                        .catch(error => {
                            /* 处理异常 */
                        })

                
            } else if (res.code === '00000000' && !res?.data?.result) {
                _this.$Message.error('推送签约失败,' + res?.data?.msg);
            }else {
                _this.$Message.error('推送签约失败,' + res.msg);
            }

            _this.volist.refresh();
        }).catch(ex => {
            _this.$Message.error(ex.message);
    })
}

const retrieveSign = () => {
    const selectedRow = _this.volist.getSelectedRow();
    if (!selectedRow) {
        _this.$Message.error("请选中一条记录");
        return;
    }
    const {signStatus} = selectedRow;
    if (signStatus !== "SIGN_COMPLETE" && signStatus !== 'SIGNING') {
        _this.$Message.error('只能对签约状态为推送成功/签约中/已签约的合同进行签约撤销');
        return;
    }
    _this.$Modal.confirm({
        title: '撤销确认',
        content: '请确认是否撤销已选中合同所属批次内全部合同文件？',
        onOk: () => {
            _this.$rest.post('/cust/phone/change/retrieve/sign', selectedRow)
                .then((res) => {
                    //发送短信
                _this.$rest.post(`/sms/sendMsg`, {applyId : props.param.applyId,dictCode:'050517',flag:'retrieve'})
                        .then(res => {
                          if (res) {
                            //   _this.Message.success(langData.base.appframe.common.saveSuccess) // 请求成功提示
                          } else {
                              _this.Message.error(langData.base.appframe.common.saveFailed) // 请求失败提示
                          }
                        })
                        .catch(error => {
                            /* 处理异常 */
                        })
                _this.volist.refresh();
                })
                .catch(ex => {
                    _this.$Message.error(ex.message);
                })
        }
    })

}

const deleteRow = () => {
    const data = _this.volist.getSelectedRow();
    if (!data ) {
        _this.$Message.error('请选中一条记录');
        return;
    }
    const {signStatus} = data
    if (signStatus !== 'INIT' && signStatus !== 'CANCELED' && signStatus !== 'FAILED') {
        _this.$Message.error('只能删除签约状态为：待推送/已撤销/推送失败的合同文件');
        return;
    }
    _this.volist.deleteRow(data)
}

const downloadDoc = () => {

    const data = _this.volist.getData();
    if (!data || data.length === 0) {
        _this.$Message.error('请选中一条记录');
        return;
    }

    _this.$rest.download(`/file/opr/downloadFileByFileId/${data[0].docId}`,'get', null, null, null, 'config')
}

const handleModifyContractor = (record) => {
    if(record.signMode==='offline'){
        //线下
        _this.$Message.error("线下授权书不能修改签约人")
    }else{
      //const selectedRow = _this.volist.getSelectedRow();
      _this.volist.invoke('updateSignerCheck',record).then(() => {
        _this.$openModal(<ContractConfigList contractDocumentId={record.contractDocumentId} type={'edit'} flushSameSignerInfo={true} context={'mid'}  />, {
            title: '修改签约人',
            width: '80%',
            defaultButton: true,
            onOk(modal, component, button) {
                modal.close()
                _this.voList.refresh()
            }
        })
      }).catch(e=>{
        _this.$Message.error(e.message)
      })

    }
}

const previewEsignPosition = (record) => {
    const fileNameSplit = record.originDocName?.split('.') || []
    const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null 
    const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.originDocId}/${fileType}`, false, 'mid');

    const info = {
        pdfUrl:pdfUrl,
        contractDocumentId: record.contractDocumentId,//合同ID
        context: 'mid',
        isView: true,//预览
        custUpload: 'N',
        noMenu:true
    }
    const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
    window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

const handleShowRecord = (record) => {
    let dataFormId = "esign-ESignRecordList";
    _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId} />, {
        contractDocumentId: record.contractDocumentId,
        title: '操作记录',
        width: '88%',
        defaultButton: false
    })
}

const getData = () => {
    return _this.volist.getData();
}

const _render = () => {
    return (
        <DataTable
            dataFormId="cust-PhoneChangeContractList"
            formReady={formReady}
            params= {{applyId: props.param.applyId}}
            showPagination={false}
            contextPath={'cust'}
        />
    )
}

defineExpose({getData})

</script>

<template>
    <component :is='_render'></component>
</template>

<style lang="less">
@import url(../../../../src/style/esign.less);
</style>