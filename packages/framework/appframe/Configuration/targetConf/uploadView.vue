<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo, DataTablePicker, Button, Icon,Notify } from "@amix/components";
import { Upload, UploadDragger, Space } from "ant-design-vue";
import serviceContext from "../../../serviceContext";
import { onUnmounted, markRaw, nextTick, reactive } from "vue";
import axios from 'axios'
const props = defineProps(["param", "reading",'tableRefresh']);
let _this = getCurrentInstance().proxy;
let insThis = {};
const state = reactive({
  targetYear: "",
  type: "",
  fileList2: [],
  maxCount: 100,
});
const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  _this.dictItems = insThis.voinfo.getDictItems("targetYear");

  state.fileList2 = insThis.voinfo.getValue("uploadExcel")?.map((item) => {
    return { name: item.fileName, status: "done", ...item };
  });

  insThis.voinfo.setItemTemplate("uploadExcel", (text, record) => {
    state.type = props.param.id;
    state.targetYear = insThis.voinfo.getValue("targetYear");
    return (
      <div class="pnlFileListBox">
        <UploadDragger
          fileList={state.fileList2}
          accept={".xlsx"}
          customRequest={customRequest}
          headers={{ "X-SESSION-TOKEN": _this.$cache.getSessionId() }}
          action={
            "preson" == state.type
              ? `${serviceContext(
                  "config"
                )}/performance/uploadPersonRank/${insThis.voinfo.getValue("targetYear")}`
              : `${serviceContext(
                  "config"
                )}/performance/uploadDepartmentRank/${insThis.voinfo.getValue("targetYear")}`
          }
          onChange={uploadFile}
          onError={handleError}
          onSuccess={handSuccess2}
          remove={removeFile2}
          showUploadList={{ showRemoveIcon: true, showDownloadIcon: false }}
          multiple={false}
          onDrop={handleDrop2}
          beforeUpload={zdBeforeUpload2}
          itemRender={({ file, actions }) => (
            <div class="pnlFileList">
              <Space style="cursor: pointer;display:flex;justify-content: space-between; align-items: center;border-bottom:1px solid#DCDCDC;padding:8px 16px;width:100% !important;">
                <span style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;width:100%;">
                  {fmtFileName(file.fileName || file.name)}
                </span>
                <span style="width:42px;display: inline-block">
                  <a
                    href="javascript:;"
                    onClick={actions.remove}
                    style="color: #0F56D5;padding-left: 8px;"
                  >
                    删除
                  </a>
                </span>
              </Space>
            </div>
          )}
        >
          <div class="ant-upload-drag-icon">
            <Icon
              type="Icon-Btn-Upload-4"
              style="font-size:32px !important; color: #0F56D5"
            />
          </div>
          <div class="ant-upload-text">
            <div style="font-size: 13px;">点击上传或将文件拖拽到此区域</div>
            <div style="font-size: 12px;">文件格式(xlsx)，最多只能上传1份文件</div>
          </div>
        </UploadDragger>
      </div>
    );
  });
};

let limitTotalFileCount = 100;
let limitTotalFileSize = 20 * 1024 * 1024;

const zdBeforeUpload2 = (file, fileListing) => {
  if (state.targetYear === null || state.targetYear === "") {
    _this.$Message.error("请选择目标时间");
    return Upload.LIST_IGNORE;
  }

  let fileTypes = new Array();
  let totalFileCount = 0;
  let totalFileSize = 0;
  for (var i = 0; i < fileListing.length; i++) {
    fileTypes.push(fileListing[i].name.slice(fileListing[i].name.lastIndexOf(".")));
  }

  if (state.fileList) {
    totalFileCount = state.fileList.length + 1;
    totalFileSize = 0;
    for (var i = 0; i < state.fileList.length; i++) {
      totalFileSize = totalFileSize + state.fileList[i].size;
      var fileName = state.fileList[i].name;
      fileTypes.push(fileName.slice(fileName.lastIndexOf(".")));
    }
  }
  totalFileSize = totalFileSize + file.size;

  if (!file.name.endsWith(".xlsx")) {
    _this.$Notify.error("仅支持上传 xlsx 的文件格式");
    return Upload.LIST_IGNORE;
  }
};

const handlePreview = () => {};
const fmtFileName = (name) => {
  return name;
  // //整机照-#租赁物名称#-2024-02-02 15:09:09.jpg）
  // let curDate=formatDate( new Date(),'yyyy-MM-dd hh:mm:ss');
  // let suffix=name.substr(name.lastIndexOf('.'),4);
  // let result=`验收${state.typeName}-${state.info.machineName}-${state.info.specifModel}-${curDate}${suffix}`;
  // return result;
};
const getSuffix = (name) => {
  if (name) {
    return name.substr(name.lastIndexOf("."), 4);
  }
  return "";
};

const uploadFile = (info) => {
  let { file, fileList } = info;

  let fileList2 = [];
  const status = file.status;
  if (status == "uploading") return;
  fileList2 = [file];
  if (status === "done") {
    _this.$Message.success("上传成功");
  } else if (status == "error") {
    if (file.response && file.response.message) {
      _this.$Message.error(file.response.message);
    } else {
      _this.$Message.error("上传失败");
    }
    fileList2 = [];
    props.updateUploadFlag && props.updateUploadFlag(false);
  } else if (status === "beforeUploadReject") {
    if (file.statusText) {
      _this.$Message.error(file.statusText);
    }
  }
  state.fileList2 = [...fileList2];
};
const handleError = (error, file) => {
  state.fileList2 = [];
  _this.$Message.error(file.message || "上传出错");
};
const handSuccess2 = (response, file) => {

  file.response = response;
  state.fileList2 = [file];
};

const customRequest = (res) => {

  const data = new FormData();
  data.append("file", res.file);
  axios.post(res.action, data, {
      responseType: "blob",
    })
    .then((res) => {
      if (res.data.size >0) {
        console.log(res);
        const blob = new Blob([res.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = URL.createObjectURL(blob);

        // 创建隐藏的下载链接并触发点击
        const link = document.createElement("a");
        link.href = url;
        link.download = "error_report.xlsx";
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();

        // 清理资源
        URL.revokeObjectURL(url);
        document.body.removeChild(link);
        Notify.error({
          description: "导入失败",
          duration: 5
        }) 
      } else {
          Notify.info({
          description: "导入成功",
          duration: 5
          })
        // _this.$Message.info("导入成功");
        props.tableRefresh()
      }
    }).catch((e) => {

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const errorData = JSON.parse(reader.result);
          Notify.error({
          description: errorData.message,
          duration: 5
          })
         //  _this.$Message.error(errorData.message);
        } catch (e) {
            console.error('无法解析错误信息:', reader.result);
        }
      };
      reader.readAsText(e.response.data);
      });
};

const removeFile2 = (info) => {
  state.fileList2 = [];
};
const handleDrop2 = (e) => {
  console.log("handleDrop2 called", e);
};


const render = () => {
  return (
    <div class={"targetconf-performanceRankExcel"}>
      <DetailInfo
        dataFormId="targetconf-performanceRankExcel"
        dataReady={dataReady}
        contextPath="config"
        saveMessageEnable={false}
      />
    </div>
  );
};

defineExpose({});
</script>
<style lang="less" scoped>
.zd-ZdBaseManualInfo {
  .ant-upload-list-item-name {
    max-width: 400px;
  }
}
:deep(.ant-upload-drag) {
  width: calc(50% - 76px) !important;
}

:deep(.ant-upload-btn) {
  min-width: 300px !important;
}
:deep(.ant-upload-wrapper) {
  display: flex;

  width: 100%;

  .ant-upload-list {
    width: calc(50% + 65px) !important;
  }
}

:deep(.pnlFileListBox) {
  width: 100% !important;
  display: flex;
  justify-content: flex-start;

  .pnlFileList {
    margin-left: 12px !important;

    .ant-space {
      width: 100% !important;
      max-width: 100% !important;
      .ant-space-item:first-child {
        max-width: calc(100% - 50px) !important;
      }
      .ant-space-item:last-child {
        max-width: 50px !important;
      }
    }
  }
}
</style>
