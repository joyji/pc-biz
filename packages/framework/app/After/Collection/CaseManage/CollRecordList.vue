<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import CollRecordInfo from './CollRecordInfo.vue';

const _this = getCurrentInstance().proxy;

const props = defineProps(["payer", "payerName", "viewflag"]);

const state = reactive({
  W: 0
});

onMounted(() => {
  state.W = _this.establish.clientWidth * 0.1
})

const formReady = async (volist) => {
  _this.volist = volist;
  if (props.viewflag === "info") {
    _this.volist.addButton([
      {
        name: "更新催记",
        type: "primary",
        onClick: updateRecord,
      },
    ]);
    _this.volist.addButton([
      {
        name: "删除",
        type: 'primary',
        onClick: deleteRecord,
      },
    ]);
  }

  _this.volist.setColumnTemplate("file", (text, record, i) => {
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

  _this.volist.setColumnTemplate('feedback', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate('litigationDetail', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate('salaryPayStatus', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
};
const updateRecord = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (selectedRow.migrationFlag === 'Y') {
    _this.$Message.error("当前为Eleasing系统迁移数据，无法修改！");
    return;
  }
  if (selectedRow.isSave === 'Y') {
    _this.$Message.error("该记录已保存，无法修改！");
    return;
  }
  _this.$openModal(<CollRecordInfo id={selectedRow.id} />, {
    defaultButton: true,
    title: "修改催收记录详情",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((data) => {
          tableRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
};
const deleteRecord = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (selectedRow.migrationFlag === 'Y') {
    _this.$Message.error("当前为Eleasing系统迁移数据，无法删除！");
    return;
  }
  if (selectedRow.isSave === 'Y') {
    _this.$Message.error("该记录已保存，无法删除！");
    return;
  }
  if (selectedRow.callTime) {
    _this.$Message.error("该记录已拨打电话，无法删除！");
    return;
  }
  _this.volist.deleteRows(_this.volist.getSelectedRows());
};

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div ref={instance => _this.establish = instance}>
      <DataTable dataFormId="collection-CaseManageCollectionRecordList"
        formReady={formReady}
        contextPath="after"
        params={{
          payer: props.payer
        }}
      />
    </div>
  );
};
defineExpose({ tableRefresh })
</script>