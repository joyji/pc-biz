<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(["deployId"]);
const formReady = async (volist) => {
  _this.volist = volist;
};
const render = () => {
  return (
    <div>
      <DetailInfo
        contextPath="after"
        dataFormId="collection-RuleDeployInfo"
        params={{ deployId: props.deployId }}
      />
      <TreeTable
        dataFormId="collection-CollRuleTree"
        keyAttribute="id"
        parentAttribute="parentId"
        toggleAttribute="minValue"
        formReady={formReady}
        // 是否默认展开全部
        expandAll
        // 关闭点击单元格收起
        toggleAttributeCell={false}
        isTreeSelected={true}
        showPagination={false}
        pageSize={0}
        params={{ deployId: props.deployId }}
      />
    </div>
  );
};
</script>
