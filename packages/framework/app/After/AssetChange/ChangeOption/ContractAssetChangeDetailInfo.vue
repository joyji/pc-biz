<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { CheckBox } from '@amix/components';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'businessId', 'tabsOptions', 'baseInfoRef', 'param']);

const state = reactive({
  optionDisabled: [],
  isShowTips: false,
  checkboxDict: [],
  changeBeforeContent: '',
  lastChangeG2: ''
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemRequired('changeContentName', true);
  _this.voInfo.setValue('changeContentName', props.data);
  state.checkboxDict = _this.voInfo.getDictItems('changeContentName');
  state.changeBeforeContent = _this.voInfo.getValue('changeContentName');
  const roles = _this.$cache.getUser().roles;
  _this.voInfo.setItemTemplate('changeContentName', (text, record, index) => {
    // 仅【资产经理】 R0503、【资产运营经理】 R0502、【资产处置经理】 R0504可以选择【司法处置】，若非以上系统角色，则不展示【司法处置】码值
    const hasNo10 = state.checkboxDict.filter(item => item.code !== 'asset_change_content.10'); // 删除‘司法处置’的字典
    let hasRoles = 0;
    if (roles.length) hasRoles = roles.filter(item => ['R0502', 'R0503', 'R0504'].includes(item.code)).length;
    return (
      <CheckBox optionDisabled={state.optionDisabled} options = {hasRoles ? state.checkboxDict : hasNo10} value={text} onChange={contentNameChange}></CheckBox>
    )
  });
  contentNameChange(_this.voInfo.getValue('changeContentName'), true);
}

const contentNameChange = (v, t) => {
  // 变更内容 选中租金计划变更asset_change_content.01 则起租日变更asset_change_content.06
  if (v && v.split(',').includes('asset_change_content.01')) state.optionDisabled = ['asset_change_content.06'];
  // 变更内容 选中起租日变更/商务条款变更 则租金计划变更不可选
  if (v && (v.split(',').includes('asset_change_content.06'))) state.optionDisabled = ['asset_change_content.01'];
  // 变更内容 没有勾选或者 没有选中 租金计划变更/起租日变更/商务条款变更 则取消禁用
  if (!v || (!v.split(',').includes('asset_change_content.01') && !v.split(',').includes('asset_change_content.06'))) state.optionDisabled = [];
  contentNameTaskVerify(v, t);
}

// 资产经理节点编辑权限
const contentNameTaskVerify = (v, t) => {
  // 【若当前已勾选优先级一的选项】，则不可取消勾选优先级一选项。若用户操作取消勾选，则系统弹出提示“该操作会影响流程走向，不支持直接修改！若要修改请退回至发起人处修改（【退回后返回类型】请选择逐级返回）。”
  // 【若当前未勾选优先级一的选项】且【已勾选了优先级二的选项】，则不可勾选优先级一的选项，也不可取消勾选全部优先级二的选项（用户可以取消勾选部分优先级二的选项，不能将优先级二的选项全部取消勾选）。若用户操作勾选/取消勾选，则用户操作失败，且系统弹出提示“该操作会影响流程走向，不支持直接修改！若要修改请退回至发起人处修改（【退回后返回类型】请选择逐级返回）。”
  // 【若当前未勾选优先级一的选项】且【未勾选优先级二的选项】，则不可勾选优先级一的选项、也不可勾选优先级二选项。若用户操作勾选，则用户操作失败，且系统弹出提示“该操作会影响流程走向，不支持直接修改！若要修改请退回至发起人处修改（【退回后返回类型】请选择逐级返回）。”
  const taskDefKey = props.param.workflowTask.taskDefKey;
  const taskKey = ['ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'];
  if (!t && taskKey.includes(taskDefKey)) {
    // 对字典进行深度拷贝
    const d = [ ...state.checkboxDict ];
    // 字典升序排序并按照value属性值分组
    const dictGrouped = d.sort((a, b) => a.value - b.value).reduce((acc, item) => {
      // 使用item的value属性作为key来分组
      if (!acc[item.value]) {
        acc[item.value] = []; // 如果该组不存在，则初始化该组
      }
      acc[item.value].push(item); // 将当前项添加到对应的组中
      return acc;
    }, {});
    const grounped1 = dictGrouped[1]; // 优先级一
    const grounped2 = dictGrouped[2]; // 优先级二
    const grounped3 = dictGrouped[3]; // 优先级三
    // 原变更内容数组
    const changeBeforeContent = state.changeBeforeContent.split(',');
    // 先变更内容数据
    const newContent = v.split(',');
    const errText = '该操作会影响流程走向，不支持直接修改！若要修改请退回至发起人处修改（【退回后返回类型】请选择逐级返回）。';
    // 判断是否原已勾选优先级一
    const hasG1 = grounped1.filter(item => changeBeforeContent.includes(item.code));
    // 判断是否现在取消勾选优先级一选项
    const cancleG1 = grounped1.filter(item => newContent.includes(item.code));
    // 原已勾选优先级一
    hasG1.length && !cancleG1.length && _this.$Modal.info({
      title: '提示',
      content: errText,
      onOk: () => {
        hasG1.forEach(item => {
          v += ',' + item.code;
        });
        // 再次勾选已经取消的优先级一
        _this.voInfo.setValue('changeContentName', v);
      },
    });
    // 原未勾选优先级一
    if (!hasG1.length) {
      // 判断是否原已勾选优先级二
      const hasG2 = grounped2.filter(item => changeBeforeContent.includes(item.code));
      if (hasG2.length) {
        // 原已勾选优先级二 不可勾选优先级一的选项
        // 判断是否现在勾选了优先级一
        const selectedG1 = grounped1.filter(item => newContent.includes(item.code));
        // 现在勾选了优先级一
        selectedG1.length && _this.$Modal.info({
          title: '提示',
          content: errText,
          onOk: () => {
            // 获取非优先级一的数据
            const noList1 = newContent.filter(item => item !== selectedG1[0].code); 
            // 取消已勾选的优先级一
            _this.voInfo.setValue('changeContentName', noList1.join());
          },
        });
        // 现在未勾选了优先级一 也不可取消勾选全部优先级二的选项
        if (!selectedG1.length) {
          // 原已勾选优先级二只有一个选项
          hasG2.length === 1 && _this.$Modal.info({
            title: '提示',
            content: errText,
            onOk: () => {
              newContent.push(hasG2[0].code);
              // 取消已勾选的优先级一 去除空值并去重
              _this.voInfo.setValue('changeContentName', Array.from(new Set(newContent.filter(item => item))).join());
            },
          });
          // 原已勾选优先级二不止一个选项
          if (hasG2.length !== 1) {
            // 现勾选的优先级二数据
            const selectedG2 = grounped2.filter(item => newContent.includes(item.code));
            // 现勾选的优先级二只剩最后一个的时候 保存下
            if (selectedG2.length === 1) state.lastChangeG2 = selectedG2[0].code;
            // 现取消全部勾选的优先级二出提示
            !selectedG2.length && _this.$Modal.info({
              title: '提示',
              content: errText,
              onOk: () => {
                newContent.push(state.lastChangeG2);
                // 勾选最后一个优先级二的数据 去除空值
                _this.voInfo.setValue('changeContentName', (newContent.filter(item => item)).join());
              },
            });
          }
        }
      } else {
        // 原未勾选优先级二
        // 不可勾选优先级一的选项、也不可勾选优先级二选项
        const selectedG1 = grounped1.filter(item => newContent.includes(item.code));
        const selectedG2 = grounped2.filter(item => newContent.includes(item.code));
        // 先勾选优先级一或优先级二有提示
        (selectedG1.length || selectedG2.length) && _this.$Modal.info({
          title: '提示',
          content: errText,
          onOk: () => {
            // 获取非优先级一的数据
            const noList1 = selectedG1.length && newContent.filter(item => item !== selectedG1[0].code) || []; 
            // 获取非优先级二的数据
            const noList2 = selectedG2.length && newContent.filter(item => item !== selectedG2[0].code) || []; 
            // 取消已勾选的优先级一或优先级二
            _this.voInfo.setValue('changeContentName', [ ...noList1, ...noList2 ].join());
          },
        });
      }
    }
  }
}

const getItems = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate(error => {
      if (!error) {
        const d = _this.voInfo.getValue('changeContentName');
        const dNames = [];
        d.split(',').forEach(item => {
          dNames.push(_this.voInfo.getDictItemName('changeContentName', item))
        });
        resolve && resolve({ names: dNames.join(','), codes: d});
      }
    });
  });
}

const render = () => {
  return (
    <div class="contractAssetChangeDetailInfo">
      <DetailInfo
        dataFormId="assetchange-ContractAssetChangeDetailInfo"
        formReady={formReady}
        saveMessageEnable={false}
        contextPath="after"
        params={{businessId: props.businessId}}
      />
      <div class="tips">注：<span>1、若取消已选中的变更内容，该变更内容对应的已填写任务信息将被清空！<br/>
        2、【商务条件变更】含付款条件变更、融资金额变更、设备金额变更。<br/>
        3、【商务条件变更】仅用于判断流程走向，若需修改合同中的商务条件请联系系统管理员。</span></div>
    </div>
  )
}

defineExpose({
  getItems,
})

</script>

<style lang="less">
.contractAssetChangeDetailInfo {
  .tips {
    color: red;
    font-size: 12px;
    display: flex;
    span {
      flex: 1;
    }
  }
}
</style>
