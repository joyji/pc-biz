<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Button } from '@amix/components';
import EnaltyConfig from './enaltyconfig';
import { getPermissions } from "@/lib/permissions";

let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const enaltyConfigRef = ref(); // 定义组件引用对象

const statusOnChange = (checked, record, i) => {
  record.status = checked ? '1' : '2';
  _this.voList.saveData([record]).then(() => {
    tableRefresh();
  });
}

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '新增自动减免规则',
    permissionCode: 'B502',
    onClick: handleOpen
  }]
  );
  _this.voList.setColumnTemplate('status', (text, record, i) => <Switch checkedChildren="是" unCheckedChildren="否"
  disabled={!getPermissions('B502')}
    checked={record.status === '1'}
    onChange={checked => {
      // 关闭
      if (!checked) {
        const effEows = _this.voList.getData().filter(r => r.status === '1');
        if (effEows && effEows.length > 0) {
          _this.$Modal.confirm({
            title: '提示',
            content: '当前规则是“已生效”状态，开启其他规则，此条自动关闭。确认关闭？',
            onOk: () => {
              statusOnChange(checked, record, i);
            }
          });
        } else {
          statusOnChange(checked, record, i);
        }
      } else {
        _this.$Modal.confirm({
          title: '提示',
          content: '请确认是否启用此规则？',
          onOk: () => {
            statusOnChange(checked, record, i);
          }
        });
      }
    }} />);
}

const expandedFormReady = (voList) => {
  _this.expandedVoList = voList;
  // 规则描述（满足条件1或条件2即可）
  _this.expandedVoList.setColumnTemplate('remark', (text, record, i) => {
    if (text) {
      const textList = text.split(';');
      let vhtml = '';
      if (textList.length > 1) {
        textList.forEach((item, index) => {
          vhtml += '● ' + item;
          if (index < textList.length) vhtml += '<br/>';
        });
        return h('div', { innerHTML: vhtml })
      } else {
        return text
      }
    }
    return text
  });
}

const viewHistory = (id) => {
  alert(id);
}

const validateUserInput = () => {
  alert('校验');
}

const resetClick = () => {
  enaltyConfigRef.value.state.dataList.forEach((info) => {
    info.value = '';
    info.comparison = '';
    $(".txtValue").val("");
    $(".selComparison").val("");
  })
}

const saveClick = (modalRef) => {
  const allInfo = enaltyConfigRef.value.getInfo();
  const saveData = {
    ruleInfoList: allInfo.dataList,
    cfgName: allInfo.cfgName,
    status: allInfo.enable
  };
  const noEBox = allInfo.dataList.filter(item => item.value === undefined || item.comparison === undefined);
  if (!allInfo.cfgName) {
    _this.$Notify.error('请填写策略名称！');
    return true;
  }
  if (noEBox.length) {
    const errName = [];
    noEBox.forEach(item => {
      errName.push(item.ruleName)
    })
    _this.$Notify.error('请填写 ' + errName.join(',') + ' 的配置');
    return true;
  }
  _this.$openLoading('配置中...')
  _this.$rest.post('/penaltyAdjust/savePenaltyAdjustRule', saveData, null, 'after').then((res) => {
    if (res.data) {
      _this.$Message.success('保存成功');
      tableRefresh();
      _this.$closeLoading()
      modalRef.close();
    } else {
      _this.$Message.error('保存发生错误：' + res.msg);
      _this.$closeLoading()
    }
  });
}

const handleOpen = () => {
  _this.$rest.post('/penaltyAdjust/getPenaltyAdjustRuleList', {}, null, 'after').then((res) => {
    const dataList = reactive(res.data.dataList);
    const dict = res.data.dict;
    const modalRef = _this.$openModal(<EnaltyConfig enableViewHistory={false} dataList={dataList} comparisonList={dict.Comparison} ref={enaltyConfigRef}
      statusList={dict.PenaltyAdjustAutoCfgStatus} viewHistoryClick={viewHistory} validateUserInput={validateUserInput}></EnaltyConfig>, {
      title: '新增自动罚息减免',
      width: '70%',
      defaultButton: false,
      footer: [
        <>
          <Button
            class="resetBtn"
            key="reset"
            type="back"
            disabled={false}
            loading={false}
            onClick={() => resetClick(modalRef)}
          >重设</Button>
          <Button
            class="saveBtn"
            key="ok"
            type="primary"
            onClick={() => saveClick(modalRef)}
          >{langData.base.appframe.configuration.ok}</Button>
        </>
      ]
    });
  });
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const expandedRowRender = (record, index) => {
  return (
    <div class="expanded-row">
      <DataTable
        dataFormId="penaltyadjust-PenaltyAdjustAutoCfgRuleList"
        contextPath="after"
        formReady={expandedFormReady}
        pageSize={0}
        params={{ cfgId: record.record.cfgId }}
      />
    </div>
  )
}

const render = () => {
  return (<DataTable
    dataFormId="penaltyadjust-PenaltyAdjustAutoCfgList"
    formReady={formReady}
    contextPath="after"
    autoScroll={true}
    pageSize={20}
    expandedRowRender={expandedRowRender}
    hiddenTooltipColumns={['status']}
  />)
}
</script>

<style lang="less" scoped>
:deep(.expanded-row .ro-data-table-buttons-common) {
  display: none;
}
</style>
