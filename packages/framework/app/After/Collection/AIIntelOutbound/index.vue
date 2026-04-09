<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import Audio from '../Untils/Audio';
import { getPermissions } from "@/lib/permissions";


/*  AI外呼 */
const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: '导出录音',
      permissionCode: "B180",
      onClick: exportExcel,
    },
  ]);

  _this.volist.setColumnTemplate('operation', (text, record, i) => {
    return operationHtml(record)
  })
};

const operationHtml = (record) => {
  if (getPermissions('B181') && getPermissions('B182')) {
    return (
      <div>
        <a onClick={() => previewAudio(record)}>{'在线听'}</a> &nbsp;
        <a onClick={() => downloadCollFile(record)}>{'下载'}</a>
      </div>)
  }
  if (getPermissions('B181')) {
    return (<div><a onClick={() => previewAudio(record)}>{'在线听'}</a></div>)
  }
  if (getPermissions('B182')) {
    return (<div><a onClick={() => downloadCollFile(record)}>{'下载'}</a></div>)
  }
};

const downloadCollFile = (record) => {
  if (record.soundFileId === null || record.soundFileId === "") {
    _this.$Message.error("无录音文件！");
    return;
  }

  const param = {
    soundFileId: record.soundFileId,
    payerName: record.payerName ? record.payerName : '',
    contractNo: record.contractNo ? record.contractNo : '',
    callTime: record.callTime,
    phone: record.phone ? record.phone : '',
    callId: record.id
  }

  _this.$openLoading('下载中...')
  _this.$rest.download(`/collection/case/bacthDownloadVideo`,
    'post', param, undefined, 'default', 'after')
    .then(res => {
      _this.$closeLoading()
    })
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
  /*
  * 在线听
  * */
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
    _this.$rest.download('/collection/custIntellOut/bacthDownloadVideos', 'post', {
      dataJsonstr: JSON.stringify(selectedRow)
    }, undefined, 'default', 'after')
      .then(res => { _this.$closeLoading() })
      .catch(err => {
        _this.$closeLoading();
        _this.$Message.error(err.message)
      });
  } else {
    const params = getCondition();
    _this.$openLoading('下载中...')
    _this.$rest.download('/collection/custIntellOut/bacthDownloadAllVideos', 'post', params, undefined, 'default', 'after')
      .then(res => { _this.$closeLoading() })
      .catch(err => {
        _this.$closeLoading();
        _this.$Message.error(err.message)
      });
  }
};

// 获取查询条件
const getCondition = () => {
  const params = {};
  const searchValues = _this.volist.getSearchValues();
  console.log(searchValues);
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

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CollAIIntellOutboundList"
        formReady={formReady}
        contextPath="after"
        selectionType="multiple"
        pageSize={20}
        showToolTip={false}
        autoScroll={true}
      />
    </div>
  );
};
</script>
