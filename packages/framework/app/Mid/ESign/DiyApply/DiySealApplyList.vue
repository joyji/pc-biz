<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
// import RecordList from '../RecordList.vue';
import DiySealApplyDetail from './DiySealApplyDetail'
import { useAppStore } from '@/stores/app'
const store = useAppStore()

let _this = getCurrentInstance().proxy;

const props = defineProps(["data", 'param','readOnly', 'diyApplyId', 'taskKey', 'background', 'isHistTaskPage'])

const formReady = async (voList) => {
  _this.voList = voList
  if (props.isHistTaskPage != undefined && !props.isHistTaskPage && (props.taskKey === '_01' || props.taskKey === '_05' || props.taskKey === '_06')) {
    voList.addButton([
      {
        name: "新增",
        onClick: handleSealApplyAdd
      }, {
        name: "修改",
        onClick: handleSealApplyUpdate,
        selectBind: true
      }, {
        name: "删除",
        onClick: handleSealApplyDelete,
        selectBind: true
      }
    ]);
  } else if(props.isHistTaskPage != undefined && !props.isHistTaskPage && props.taskKey === '_08'){
    voList.addButton([
     {
        name: "生成用印密钥",
        onClick: handleSealApplyGenerateKey
      }
    ]);
  }
}
const dataReady = (voList) => {
  _this.voList = voList
}

// 新增用印
const handleSealApplyAdd = () => {
  openSealInfoModel("新增", "add");
}

// 修改用印
const handleSealApplyUpdate = () => {
  const selectRows = _this.voList.getSelectedRows();
  if (selectRows.length > 1) {
    _this.$Message.error('请选中一条记录进行修改');
    return;
  }
  if (selectRows[0].sealCode) {
    _this.$Message.error('已生成用印码，不可修改!');
    return;
  }
  openSealInfoModel("修改", "update", selectRows[0]['sealId']);
}

// 删除用印
const handleSealApplyDelete = () => {
  const selectRows = _this.voList.getSelectedRows();
  let sealCodeItem = selectRows.filter(item => item.sealCode);
  if (sealCodeItem && sealCodeItem.length > 0) {
    _this.$Message.error('已生成用印码，不可删除!');
    return;
  }
  _this.$Modal.confirm({
    title: "提示",
    content: "是否确定删除？",
    onOk: () => {
      _this.voList.deleteRows(selectRows);
    }
  })
}

// 生成用印密钥
const handleSealApplyGenerateKey = () => {
  let dataList = _this.voList.getData();
  if (dataList.length == 0) {
    _this.$Message.error("当前没有数据可生成");
    return;
  }
  let sealCodeItem = dataList.filter(item => !item.sealCode);
  if (sealCodeItem.length === 0) {
    _this.$Message.error("仅可操作未生成用印码的记录。");
    return;
  }
  _this.$Modal.confirm({
    title: "提示",
    content: "确认生成用印密钥吗？",
    onOk: () => {
      _this.$openLoading('正在生成用印码...', 2000);
      _this.voList.invoke('generaSealCode',{diyApplyId: props.diyApplyId}).then(res =>{
        if(res.code === '00000000'){
          _this.voList.refresh();
          _this.$closeLoading();
        }
      }).catch(err =>{
        _this.$Message.error(err.message || '生成用印码失败');
        _this.$closeLoading();
      })
    }
  })
}

// 新增用印申请窗体
const openSealInfoModel = (title, action, sealId) => {
  _this.$openModal(<DiySealApplyDetail
    refresh={_this.voList.refresh}
    diyApplyId={props.diyApplyId}
    sealId= {sealId}
  />, {
    title: title,
    defaultButton: true,
    width: '550px',
    onOk: (modal, component, btn) => {
      component.save().then(res =>{
      modal.close(); // 请求成功处理"
      _this.voList.refresh();
      })
    },
    onCancel: (a, b) => {
    }
  });
}

const render = () => {
    return (
        <div>
            <DataTable
                dataFormId="esign-DiySealApplyList"
                formReady={formReady}
                dataReady={dataReady}
                params={{ diyApplyId: props.diyApplyId}}
                contextPath={'mid'}
                selectionType={'multiple'}
                />
        </div>
    );
}

</script>
<style lang='less'></style>