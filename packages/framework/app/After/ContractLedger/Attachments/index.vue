<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { AutoTooltip } from '@amix/components';

const props = defineProps(['contractId', 'contractStage', 'custName']);

const _this = getCurrentInstance().proxy;

const midTableRef = ref();
const state = reactive({
  columns: [{
    title: '序号',
    key: 'index',
    dataIndex: 'index',
    width: '50px'
  }, {
    title: '流程名称',
    key: 'procName',
    dataIndex: 'procName',
    width: '160px'
  }, {
    title: '文件类型',
    key: 'itemName',
    dataIndex: 'itemName',
    width: '180px'
  }, {
    title: '文件名称',
    key: 'fileName',
    dataIndex: 'fileName',
    width: '220px',
    customRender: ({ text, record }) => {
      return (
        <AutoTooltip title={text}>
          <a onClick={() => eyePreviewFile(record)} 
            style={{width: '220px', display: 'block', overflow:'hidden', whiteSpace: 'nowrap', textOverflow:'ellipsis'}}>
            {text}
          </a>
        </AutoTooltip>
      )
    },
  }, {
    title: '上传节点',
    key: 'objectNodeIntro',
    dataIndex: 'objectNodeIntro',
    width: '120px'
  }, {
    title: '文件大小',
    key: 'fileSize',
    dataIndex: 'fileSize',
    width: '80px'
  }, {
    title: '创建人',
    key: 'createdBy',
    dataIndex: 'createdBy',
    width: '100px'
  }, {
    title: '创建时间',
    key: 'createdTime',
    dataIndex: 'createdTime',
    width: '180px'
  }, {
    title: '文件说明',
    key: 'desc',
    dataIndex: 'desc',
    width: '200px'
  }],
  // {
  //   title: '附件下载次数',
  //   key: 'downloadTimes',
  //   dataIndex: 'downloadTimes',
  //   width: '100px'
  // }
  preAttachmentsList: [],
  midAttachmentsList: [],
  afterAttachmentsList: [],
  preSelectedRowKeys: [],
  midSelectedRowKeys: [],
  afterSelectedRowKeys: []
});

onMounted(() => {
  getData();
})

const getData = () => {
  _this.$rest.post('/contractLedger/selectRelationAttachmentList', {
    contractId: props.contractId,
    contractStage: props.contractStage,
  }, null, 'after').then(res => {
    if (res.code === '00000000') {
      const preList = res.data.preRelationAttachmentList;
      const midList = res.data.midRelationAttachmentList;
      const afterList = res.data.afterRelationAttachmentList;
      preList.length && preList.forEach((item, i) => {
        item.index = i + 1;
      });
      midList.length && midList.forEach((item, i) => {
        item.index = i + 1;
      });
      afterList.length && afterList.forEach((item, i) => {
        item.index = i + 1;
      });
      state.preAttachmentsList = preList;
      state.midAttachmentsList = midList;
      state.afterAttachmentsList = afterList;
    } else {
      _this.$message.error(res.httpMsg);
    }
  }).catch(error => {
      // 处理异常
      console.log(error.message);
  })
}

const eyePreviewFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName});
}

const download = () => {
  const preSelected = state.preAttachmentsList.filter(item => state.preSelectedRowKeys.includes(item.itemId));
  const midSelected = state.midAttachmentsList.filter(item => state.midSelectedRowKeys.includes(item.itemId));
  const afterSelected = state.afterAttachmentsList.filter(item => state.afterSelectedRowKeys.includes(item.itemId));
  let fileList = [...preSelected, ...midSelected, ...afterSelected];
  if (fileList.length) {
    fileList = fileList.filter((obj, index, self) => index === self.findIndex((t) => t.itemId === obj.itemId));
    _this.$rest.download('/contractLedger/downloadAttachementZip', 'post', {
      custName: props.custName,
      fileList,
    }, 'default', 'after');
  } else {
    _this.$message.warn('请至少选择一条数据！');
  }
}

const onPreSelectChange = (keys) => {
  state.preSelectedRowKeys = keys;
}

const onMidSelectChange = (keys) => {
  state.midSelectedRowKeys = keys;
}

const onAfterSelectChange = (keys) => {
  state.afterSelectedRowKeys = keys;
}

const _render = () => {
  return (
    <div class="attachment-list">
      <Button type="primary" onClick={() => download()} style={{marginLeft: '12px', marginTop: '17px'}}>批量下载</Button>
      <Fieldset legend="租前流程">
        <Table
          columns={state.columns}
          dataSource={state.preAttachmentsList}
          pagination={false}
          rowKey={'itemId'}
          rowSelection={{selectedRowKeys: state.preSelectedRowKeys, onChange: onPreSelectChange}}
        />
      </Fieldset>
      <Fieldset legend="租中流程">
        <Table
          ref={midTableRef}
          columns={state.columns}
          dataSource={state.midAttachmentsList}
          pagination={false}
          rowKey={'itemId'}
          rowSelection={{selectedRowKeys: state.midSelectedRowKeys, onChange: onMidSelectChange}}
        />
      </Fieldset>
      <Fieldset legend="租后流程">
        <Table
          columns={state.columns}
          dataSource={state.afterAttachmentsList}
          pagination={false}
          rowKey={'itemId'}
          style={{tableLayout: 'fixed'}}
          rowSelection={{selectedRowKeys: state.afterSelectedRowKeys, onChange: onAfterSelectChange}}
        />
      </Fieldset>
    </div>
  )
}
</script>

<style lang="less" scoped>
.attachment-list {
  :deep(.ant-table-content) {
    overflow-y: auto;
    table {
      table-layout: fixed !important;
    }
  }
}
</style>
