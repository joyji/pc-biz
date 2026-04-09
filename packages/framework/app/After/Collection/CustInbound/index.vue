<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import Audio from '../Untils/Audio';
import CustInboundInfo from './CustInboundInfo.vue';
import CustInboundEditInfo from './CustInboundEditInfo.vue';
import { getPermissions } from "@/lib/permissions";

const _this = getCurrentInstance().proxy;

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "导出录音",
      icon: "Icon-Btn-Download-4",
      permissionCode: "B183",
      onClick: exportExcel,
    },
  ]);

  _this.volist.addButton([
    {
      selectBind: true,
      name: "修改",
      permissionCode: "B183",
      onClick: saveInfo,
    }
  ]);

  _this.volist.setColumnTemplate('operation', (text, record, i) => {
    return operationHtml(record)
  })
};


const operationHtml = (record) => {
  if (getPermissions('B184') && getPermissions('B185')) {
    return (
      <div>
        <a onClick={() => previewAudio(record)}>{'在线听'}</a> &nbsp;
        <a onClick={() => downloadCollFile(record)}>{'下载'}</a>
      </div>)
  }
  if (getPermissions('B184')) {
    return (<div><a onClick={() => previewAudio(record)}>{'在线听'}</a></div>)
  }
  if (getPermissions('B185')) {
    return (<div><a onClick={() => downloadCollFile(record)}>{'下载'}</a></div>)
  }
};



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
    .then(res => {
      _this.$closeLoading()
    })
    .catch(err => {
      _this.$closeLoading();
      _this.$Message.error(err.message)
    });
};

const saveInfo = () => {
  const selectRow = _this.volist.getSelectedRows();
  if (!selectRow || selectRow.length > 1) {
    _this.$Message.warn("请选择一条！");
    return;
  }
  const selectedRow = _this.volist.getSelectedRow();
  // 去除改字段，匹配上了 还款主体就有数据,查看页面
  if (selectedRow.isMatch === 1) {
    _this.$openModal(<CustInboundInfo id={selectedRow.id} />, {
      defaultButton: false,
      title: "客户（呼入）信息查看详情"
    });
  } else {
    // 修改数据
    _this.$openModal(<CustInboundEditInfo id={selectedRow.id} />, {
      defaultButton: true,
      title: "客户（呼入）信息详情",
      refresh: tableRefresh,
      onOk: (modal, component, btn) => {
        component.save()
          .then((res) => {
            tableRefresh();
            modal.close();
          })
          .catch((e) => {
            _this.$Message.error(e.message);
            btn.setLoading(false);
          });
      },
    });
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
    _this.$rest.download('/collection/custInbound/bacthDownloadVideos', 'post', {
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
    _this.$rest.download('/collection/custInbound/bacthDownloadAllVideos', 'post', params, undefined, 'default', 'after')
      .then(res => { _this.$closeLoading() })
      .catch(err => {
        _this.$closeLoading();
        _this.$Message.error(err.message)
      });

    // _this.volist.exportExcel(true, "客户（呼入）管理.xlsx");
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

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CustInboundList"
        selectionType="multiple"
        formReady={formReady}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
      />
    </div>
  );
};
</script>
