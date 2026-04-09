<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import Audio from '../Untils/Audio';
import { getPermissions } from "@/lib/permissions";

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: '导出录音',
      permissionCode: "B186",
      onClick: exportExcel,
    },
  ]);

  _this.volist.setColumnTemplate('operation', (text, record, i) => {
    return operationHtml(record)
  });

  _this.volist.setColumnTemplate("fileId", (text, record, i) => {
    return (
      <div>
        <Download
          action={`/collection/case/downloadCollFile/${record.fileId}`}
          disabled={!record.fileId}
          name="下载"
        />
      </div>
    )
  })


};

const operationHtml = (record) => {
  if (getPermissions('B187') && getPermissions('B188')) {
    return (
      <div>
        <a onClick={() => previewAudio(record)}>{'在线听'}</a> &nbsp;
        <a onClick={() => downloadCollFile(record)}>{'下载'}</a>
      </div>)
  }
  if (getPermissions('B187')) {
    return (<div><a onClick={() => previewAudio(record)}>{'在线听'}</a> &nbsp;</div>)
  }
  if (getPermissions('B188')) {
    return (<div><a onClick={() => downloadCollFile(record)}>{'下载'}</a></div>)
  }
};




const exportExcel = () => {
  const selectedRow = _this.volist.getSelectedRows();
  if (selectedRow && selectedRow.size() > 0) {
    let val = true;
    selectedRow.forEach(item => {
      if (item.soundFileId) {
        val = false;
      }
    })
    if (val) {
      _this.$Message.error("无录音文件！");
      return;
    }
    _this.$openLoading('下载中...')
    _this.$rest.download('/collection/custOutgoing/bacthDownloadVideos', 'post', {
      dataJsonstr: JSON.stringify(selectedRow)
    }, undefined, 'default', 'after')
      .then(res => { _this.$closeLoading() })
      .catch(err => {
        _this.$closeLoading();
        _this.$Message.error(err.message)
      });
  } else {
    // 导出全部数据
    const params = getCondition();
    _this.$openLoading('下载中...')
    _this.$rest.download('/collection/custOutgoing/bacthDownloadAllVideos', 'post', params, undefined, 'default', 'after')
      .then(res => { _this.$closeLoading() })
      .catch(err => {
        _this.$closeLoading();
        _this.$Message.error(err.message)
      });

    // _this.volist.exportExcel(true, "客户（呼出）管理.xlsx");
  }
};


// 获取查询条件
const getCondition = () => {
  const params = {};
  const searchValues = _this.volist.getSearchValues();
  if (searchValues.type === 'ad') {
    const values = searchValues.values
    params.type = searchValues.type
    if (values.contractNo !== undefined) {
      params.contractNo = values.contractNo.value
    }
    if (values.isConnect !== undefined) {
      params.isConnect = values.isConnect.value
    }
    if (values.payerName !== undefined) {
      params.payerName = values.payerName.value
    }
    if (values.callTime !== undefined) {
      params.callTimeStart = values.callTime.value[0]
      params.callTimeEnd = values.callTime.value[1]
    }
  } else if (searchValues.type === 'quick') {
    const values = searchValues.values
    params.type = searchValues.type
    if (values !== null && values !== '') {
      params.keyword = values
    }
  }
  return params;
}




// 客户（呼出）管理录音下载
const downloadCollFile = (record) => {
  if (record.soundFileId === null || record.soundFileId === "") {
    _this.$Message.error("无录音文件！");
    return;
  }
  var param = {
    soundFileId: record.soundFileId,
    payerName: record.payerName ? record.payerName : '',
    contractNo: record.contractNo ? record.contractNo : '',
    callTime: record.callTime,
    phone: record.phone ? record.phone : '',
    callId: record.callId
  }
  _this.$openLoading('下载中...')
  _this.$rest.download(`/collection/case/bacthDownloadVideo`,
    'post', param, undefined, 'default', 'after')
    .then(res => { _this.$closeLoading() })
    .catch(err => {
      _this.$closeLoading();
      _this.$Message.error(err.message)
    });
};


const previewAudio = (record) => {
  if (record.soundFileId === null || record.soundFileId === "") {
    _this.$Message.error("无录音文件！");
    return;
  }
  _this.$openLoading('加载中...')
  _this.$rest.get(`/collection/case/getRecordFileUrl/${record.soundFileId}`, {}, null, 'after')
    .then((data) => {
      _this.$closeLoading()
      if (!data) {
        _this.$Message.error("获取录音文件异常！");
        return;
      }
      const audioUrl = data.data;
      _this.$openModal(<Audio audioUrl={audioUrl} autoPlay={true} />, {
        defaultButton: true,
        title: "录音预览",
        width: 400,
        onOk: (modal) => {
          modal.close();
        },
      });
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CustOutgoingList"
        formReady={formReady}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
        selectionType="multiple"
      />
    </div>
  );
};
</script>