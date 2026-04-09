<template>
  <component :is='render'></component>
  <Modal v-show="state.previewVisible" :open="state.previewVisible" :title="state.previewTitle" :footer="null" @cancel="handleCancel"  class="previewImage">
    <component :is='picRender'></component>
  </Modal>
</template>

<script lang="jsx" setup>
import {utils} from '@amix/tools';
import {Image, Modal} from "ant-design-vue";

const {formatDate} = utils;

const state = reactive({
  previewVisible:false,
  previewTitle:'',
  previewUrlList:[],
});

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: '导出',
      onClick: exportExcel
    }
  ]);
  _this.volist.setColumnTemplate("fileId", (text, record, i) => {
      return (
          <div>
            <a  onClick={() => downloadCollFile(record)}>{'下载'}</a>
            &nbsp;&nbsp;
            <a  onClick={() => preView(record)}>{'预览'}</a>
          </div>
      )
  });
  _this.volist.setColFixed(["payerName", "planCollDate", "actualCollDate"], 'left');

  _this.volist.setColumnWidth(['todayProgress','custCapacityAsse','repayWillAsse', 'guarantCapacityAsse','pledgedAsse','concluNext','visitAddress','locationDetail'], '200px');
};
const downloadCollFile = (record) => {
  const param = {
    id: record.id
  }
  _this.$openLoading('下载中...')
  _this.$rest.download(`/inpection/bacthDownloadVideos`,
      'post', param, undefined, 'default', 'after')
      .then(res => { _this.$closeLoading() })
      .catch(err => {
        _this.$closeLoading();
        _this.$Message.error(err.message)
      });
};


const exportExcel = () => {
  const allSelctedRows = _this.volist.getAllSelectedRows();
  let date = formatDate(new Date(),"yyyy-MM-dd");
  if (allSelctedRows.length) {
    _this.volist.exportExcel(true, '现场催收记录_'+date+'.xlsx', allSelctedRows, 'ASYNC', undefined, undefined, 50000);

  } else {
    _this.volist.exportExcel(true, '现场催收记录_'+date+'.xlsx', undefined, 'ASYNC', undefined, undefined, 50000);
  }

}

const handleCancel = (e) => {
  state.previewVisible = false;
  state.previewTitle = '';
  state.previewUrlList = [];
}

const preView = (record) => {
  const param = {
    procId: record.procId,
    uniqueCode: 'phone'
  }
  _this.$openLoading('加载中...')
  _this.$rest.post(`/file/opr/getFileDTOList`
      , param, null,  'config')
      .then(res => {
        if(res.code === "00000000") {
          let dataArr = res.data;
          if(dataArr && dataArr.length > 0) {
            let fileUrl = dataArr.filter(item => {
              let fileName = item.name;
              if(fileName) {
                fileName = fileName.toLowerCase();
                if(fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") || fileName.endsWith(".png") || fileName.endsWith(".gif")) {
                  return true;
                }
              }
              return false;
            }).map(item => {
              return _this.$rest.getRequestURL(`/file/opr/showFile/${item.fileId}`, {}, 'config');
            });
            if(fileUrl && fileUrl.length > 0) {
              state.previewUrlList = fileUrl;
              state.previewVisible = true;
            }else{
              _this.$Message.error("未查询到图片附件");
            }
          }else{
            _this.$Message.error("未查询到图片附件");
          }
        }else{
          _this.$Message.error(res.msg);
        }
      })
      .catch(err => {
        _this.$Message.error("预览文件失败")
      }).finally(() => {
    _this.$closeLoading()
  });
};

const picRender = () => {
  return (
      // 使用 PreviewGroup 包裹多个 Image 组件
      <Image.PreviewGroup>
        {state.previewUrlList.map((src, index) => (
            <Image
                key={index}
                width={80} // 设置列表中的缩略图宽度
                src={src}
                alt={`图片 ${index + 1}`}
            />
        ))}
      </Image.PreviewGroup>
  );
}

const render = () => {
  return (
    <div>
      <div>
        <DataTable dataFormId="inpection-CollConfirmRecordList"
          formReady={formReady}
          contextPath="after"
          pageSize={20}
          autoScroll={true}
        />
      </div>
    </div>
  );
};
</script>
