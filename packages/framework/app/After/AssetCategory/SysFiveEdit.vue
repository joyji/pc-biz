<template>
  <div class="sys-five-edit-box">
    <div class="sys-five-edit">
      <div class="title">定性：</div>
      <div class="content">
        <div class="edit">
          <TextArea class="sys-textArea" :rows="2" placeholder='请输入认定理由（定性）' v-model:value="state.qualitativeTxt"
            :showCount="false" />
        </div>
        <Icon type="Icon-Form-Add2" class="add" @click="add(state.qualitativeList)" />
        <div class="edit-box">
          <div class="item" v-for="(item, index) in state.qualitativeList" :key="'qualitative' + index">
            <div class="edit">
              <TextArea class="sys-textArea" :rows="2" placeholder='请输入认定理由（定性）'
                v-model:value="state.qualitativeList[index]" :showCount="false" />
            </div>
            <Icon type="Icon-Form-Delect21" class="remove" @click="remove(index, 'qualitativeList')" />
          </div>
        </div>
      </div>
    </div>
    <div class="sys-five-edit">
      <div class="title">定量：</div>
      <div class="content">
        <div class="edit">
          <TextArea class="sys-textArea" :rows="2" placeholder='请输入认定理由（定量）' v-model:value="state.quantifyTxt"
            :showCount="false" />
        </div>
        <Icon type="Icon-Form-Add2" class="add" @click="add(state.quantifyList)" />
        <div class="edit-box">
          <div class="item" v-for="(item, index) in state.quantifyList" :key="'quantify' + index">
            <div class="edit">
              <TextArea class="sys-textArea" :rows="2" placeholder='请输入认定理由（定量）'
                v-model:value="state.quantifyList[index]" :showCount="false" />
            </div>
            <Icon type="Icon-Form-Delect21" class="remove" @click="remove(index, 'quantifyList')" />
          </div>
        </div>
      </div>
    </div>
    <div class="sys-five-edit">
      <div class="title">认定结果：</div>
      <div class="content">
        <div class="edit" style="margin-right:30px;">
          <TextArea class="sys-textArea" :rows="2" placeholder='请输入认定结果' v-model:value="state.result"
            :showCount="false" />
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="jsx" setup>

import { TextArea } from '@amix/components';

const _this = getCurrentInstance().proxy;

const props = defineProps(['saveUrl', 'sysD', 'id']);

const state = reactive({
  qualitativeTxt: '',
  qualitativeList: [],
  quantifyTxt: '',
  quantifyList: [],
  result: '',
});

onMounted(() => {
  state.quantifyList = [];
  state.qualitativeList = [];
  // 赋值定性
  const qualitativeL = props.sysD.reasonList && props.sysD.reasonList.filter(item => item.analysisType === '01');
  if (qualitativeL && qualitativeL.length) {
    qualitativeL.forEach((item, i) => {
      if (i === 0) {
        state.qualitativeTxt = item.reasonContent;
      } else {
        state.qualitativeList.push(item.reasonContent)
      }
    });
  }
  // 赋值定量
  const quantifyL = props.sysD.reasonList && props.sysD.reasonList.filter(item => item.analysisType === '02');
  if (quantifyL && quantifyL.length) {
    quantifyL.forEach((item, i) => {
      if (i === 0) {
        state.quantifyTxt = item.reasonContent;
      } else {
        state.quantifyList.push(item.reasonContent)
      }
    });
  }
  // 赋值认定结果
  state.result = props.sysD.result && props.sysD.result.reasonContent
})

// 添加定性 或 定量
const add = (list) => {
  if (list.length > 3) {
    _this.$Message.error("新增理由不能超过5条数据");
    return;
  }
  list.push('');
}

// 删除定性 或 定量
const remove = (index, listName) => {
  if (listName === 'qualitativeList') {
    state.qualitativeList = state.qualitativeList.filter((item, i) => i !== index);
  } else {
    state.quantifyList = state.quantifyList.filter((item, i) => i !== index);
  }
}

const save = () => {
  return new Promise((resolve, reject) => {
    const d = {
      reasonList: [],
      result: {}
    };
    const qualitativeD = [...state.qualitativeList];
    if (qualitativeD.filter(item=>!item || item === '').length > 0) {
      _this.$Message.error("新增定性/定量理由不能为空");
      return;
    }
    const quantifyD = [...state.quantifyList];
    if (quantifyD.filter(item=>!item || item === '').length > 0) {
      _this.$Message.error("新增定性/定量理由不能为空");
      return;
    }
    if (state.qualitativeTxt) qualitativeD.unshift(state.qualitativeTxt);
    qualitativeD.forEach(item => {
      d.reasonList.push({
        id: props.id,
        analysisType: '01',
        reasonContent: item
      });
    });
    if (state.quantifyTxt) quantifyD.unshift(state.quantifyTxt);
    quantifyD.forEach(item => {
      d.reasonList.push({
        id: props.id,
        analysisType: '02',
        reasonContent: item
      });
    });
    d.result.id = props.id;
    d.result.reasonContent = state.result;
    _this.$rest.post(props.saveUrl, d, null, 'after').then(res => {
      resolve && resolve(res);
    }).catch(error => {
      reject && reject(error);
    });
  });
}

defineExpose({
  save,
})
</script>

<style lang='less'>
.sys-five-edit-box {
  margin: 0 10px;

  .sys-five-edit {
    margin-bottom: 10px;
  }

  .sys-five-edit,
  .content {
    display: flex;
    flex-wrap: wrap;
  }

  .edit-box {
    width: 100%;

    .item {
      margin-top: 10px;
      display: flex;
      flex-wrap: wrap;
    }
  }

  .edit,
  .content {
    flex: 1;
  }

  .add {
    color: #0F56D5;
    font-size: 20px;
    cursor: pointer;
    margin-left: 10px;
  }

  .remove {
    color: #F53F3F;
    font-size: 20px;
    cursor: pointer;
    margin-left: 10px;
  }

  .sys-textArea {
    width: 100%;
  }

  .title {
    width: 80px;
    text-align: right;
  }
}
</style>