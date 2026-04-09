<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件
import { Modal, rest, Message } from '@amix/components/src/index'
import {refreshSignStatus, revockEsign, download} from'@/hooks/useEsignApiHook'
import { Select } from 'ant-design-vue'
import RecordList from '../RecordList';
import { getCurrentInstance } from 'vue';

let _this = getCurrentInstance().proxy;

const state = reactive({})

onMounted(() => {
})

const formReady = async (voList) => {
    _this.voList = voList;
    voList.addButton([{
        name: '刷新签约状态',
        onClick: handlerRefresh
    }, {
        name: '下载',
        type:'secondary',
        selectBind: true,
        onClick: handleDownload
    }]
    )
};

const handleDownload = () => {
  const selectedRows = _this.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.lastFileId) {
        fileIdList.push(item.lastFileId);
    }
  })
  download(_this, fileIdList, '批量下载-' + dayjs(new Date()).format('YYYYMMDDHHmmss') + '.zip', selectedRows[0].lastFileName);
}

const handlerRefresh = () => {
    const selectedRows = _this.voList.getSelectedRows();
    if (selectedRows.length == 0) {
        Message.warn('请选择一条数据');
        return;
    }
    if (selectedRows.length > 1) {
        Message.error('只能选择一行数据进行操作');
        return;
    }
    if(selectedRows[0].signStatus === 'INIT' || selectedRows[0].signStatus === 'CANCELED' || selectedRows[0].signStatus === 'FAILED') {
        Message.error('仅已推送签约状态的数据可推送签约');
        return;
    }
    Modal.confirm({
        title: '提示',
        content: '确定刷新签约状态吗?',
        onOk: () => {
            _this.$rest.get('/esign/refreshSignStatus/' + selectedRows[0].contractDocumentId, {},undefined,"mid")
                .then(res => {
                    if (res) {
                        Message.success('刷新成功');
                    } else {
                        Message.success('刷新失败');
                    }
                })
                .catch(error => {
                    // 处理异常
                    Message.error(error.message);
                })
        }
    })
}

const handleShowRecord = (record) => {
    _this.$openModal(<RecordList />, {
        contractDocumentId: record.contractDocumentId,
        title: '操作记录',
        width: '50%',
        defaultButton: false
    })
}

const handleShowSignerList = (record) => {
    const modalRef = _this.$openModal(<SignerList />, {
        contractDocumentId: record.contractDocumentId,
        title: '签约人信息',
        width: '70%',
        defaultButton: false
    })
}
const previewPDF = (title, baseFileId) => {
 //框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl}) 
  //组件预览方式
//   const pdfUrl = config.baseUrl + `mid/esign/download/${baseFileId}`;
//   _this.$flexTabs.open(title, "Mid/ESign/PreviewPdf", { pdfUrl: pdfUrl })
}

// 签约方式切换
const handleChangeOnlineSign = (e, a) => {
    _this.$rest.post('/esign/updateOnlineSigning', { onlineSigning: e.target.value, contractDocumentId: e.currentTarget.id },undefined,"mid").then(ret => {
        if (ret.data) {
            Message.success('操作成功');
            tableRefresh();
        }
    }).catch(e => {
        Message.error(e.message);
    })
}

const dataReady = (voList) => {
    _this.voList = voList;
    let signStatusDic = _this.voList.getColumnDict("signStatus");

    //签约状态
    _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
        let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
        let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
        return h("div", { class: "signStatus", innerHTML: vhtml });
    });

    // 是否发起撤销
    _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
        return text === 'Y' ? '是' : '否';
    });
    // 客商是否签毕
    _this.voList.setColumnTemplate('thirdComplete', (text, record, i) => {
        return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
    });
    //签署进度
    _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
        let progress = record.thirdSignCount === 0||record.totalCompleteCount===0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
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

    //原始文件
    _this.voList.setColumnTemplate('fileName', (text, record, i) => {
        return <a onClick={() => { previewPDF('在线查看', record.baseFileId) }}>{record.fileName}</a>
    });

    //最新文件
    _this.voList.setColumnTemplate('lastFileName', (text, record, i) => {
        return <a onClick={() => { previewPDF('在线查看', record.lastBaseFileId) }}>{record.lastFileName}</a>
    });

    _this.voList.setColumnTemplate('operation', (text, record, i) => {
        return <div>
            <a onClick={() => handleShowRecord(record)}> 操作记录 </a>
        </div>;
    });
};

const tableRefresh = () => {
    _this.voList.refresh();
};

const render = () => {
    return (<DataTable
        dataFormId="esign-ESignProgressFileList"
        formReady={formReady}
        dataReady={dataReady}
        autoScroll={true}
        contextPath="mid"
        pageSize={20}
        selectionType='multiple' />)
}
</script>

<style lang="less">
</style>