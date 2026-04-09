<template>
  <div class="sys-manage-edit-box">
    <div class="sys-manage-edit">
      <div class="title">理由：</div>
      <div class="content">
        <div class="edit">
          <TextArea class="sys-textArea" :rows="2" placeholder='最大逾期天数名称风险类' v-model:value="state.argumentTxt"
            :showCount="false" />
        </div>
        <Icon type="Icon-Form-Add2" class="add" @click="add" />
        <div class="edit-box">
          <div class="item" v-for="(item, index) in state.argumentList" :key="'qualitative' + index">
            <div class="edit">
              <TextArea class="sys-textArea" :rows="2" placeholder='最大逾期天数名称风险类'
                v-model:value="state.argumentList[index]" :showCount="false" />
            </div>
            <Icon type="Icon-Form-Delect21" class="remove" @click="remove(index)" />
          </div>
        </div>
      </div>
    </div>
    <div class="sys-manage-edit">
      <div class="title">认定结果：</div>
      <div class="content">
        <div class="edit" style="margin-right:30px;">
          <TextArea class="sys-textArea" :rows="2" placeholder='按逾期天数判定分类为风险类' v-model:value="state.result"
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
  argumentTxt: '',
  argumentList: [],
  result: '',
});

onMounted(() => {
  // 理由
  const argumentL = props.sysD.reasonList;
  if (argumentL && argumentL.length) {
    argumentL.forEach((item, i) => {
      if (i === 0) {
        state.argumentTxt = item;
      } else {
        state.argumentList.push(item)
      }
    });
  }
  // 赋值认定结果
  state.result = props.sysD.result
})

// 添加理由
const add = () => {
  if (state.argumentList.length > 3) {
    _this.$Message.error("新增理由不能超过5条数据");
    return;
  }
  state.argumentList.push('');
}

// 删除理由
const remove = (index, listName) => {
  state.argumentList = state.argumentList.filter((item, i) => i !== index);
}

const save = () => {
  return new Promise((resolve, reject) => {
    const d = {
      reasonList: [],
      result: {}
    };
    const argumentD = [...state.argumentList];
    if (argumentD.filter(item=>!item || item === '').length > 0) {
      _this.$Message.error("新增理由不能为空");
      return;
    }
    if (state.argumentTxt) argumentD.unshift(state.argumentTxt);
    d.reasonList = argumentD;
    d.result = state.result;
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
.sys-manage-edit-box {
  margin: 0 10px;

  .sys-manage-edit {
    margin-bottom: 10px;
  }

  .sys-manage-edit,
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