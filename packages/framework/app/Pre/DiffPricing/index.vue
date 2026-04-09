<template>
  <component :is="_renderDiffPricing"></component>
</template>

<script lang="jsx" setup>

import OperateRecordList from "./OperateRecordList";
import { cache } from "@amix/tools";
import { utils } from '@amix/tools';

let _this  = getCurrentInstance().proxy;
const user = cache.getUser();
const props = defineProps({});
const { formatDate } = utils;


const state = reactive({});
const styleObj={display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'200px'};

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "新增",
      type: "primary",
      icon: "Icon-Form-Add-Nomal",
      permissionCode: 'B96',
      onClick: newAdd,
    },
    {
      name: "编辑",
      type: "primary",
      icon: "Icon-Form-Add-Nomal",
      permissionCode: 'B503',
      onClick: edit,
    },
    {
      name: "删除",
      type: "primary",
      selectBind: true,
      icon: "gy-delete",
      permissionCode: 'B97',
      onClick: deleteItem,
    },
    {
      name: "变更",
      type: "primary",
      icon: "gy-change",
      selectBind: true,
      permissionCode: 'B98',
      onClick: change,
    },
    {
      name: "操作记录",
      type: "primary",
      icon: "Icon-Btn-Details",
      selectBind: true,
      permissionCode: 'B99',
      onClick: operateRecord,
    },
    {
      name: "导出",
      icon: "Icon-Btn-Download-4",
      permissionCode: 'B100',
      onClick: handleExport,
    },
    {
      name: "作废",
      type: "primary",
      selectBind: true,
      icon: "gy-delete",
      permissionCode: 'D320',
      onClick: scrapItem,
    },
  ]);

  _this.voList.setColumnWidth(['businessType','businessDirectionMinor','businessDirectionSub'],'200px');
  _this.voList.setColumnTemplate('businessType', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <span style={style}>{text}</span>
        </AutoTooltip>
    );
  });
  _this.voList.setColumnTemplate('businessDirectionMajor', (text, record, i) => {
    return (
        <AutoTooltip title={text} style={styleObj}>
          {text}
        </AutoTooltip>
    );
  });
  _this.voList.setColumnTemplate('businessDirectionMinor', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <span style={style}>{text}</span>
        </AutoTooltip>
    );
  });
  _this.voList.setColumnTemplate('businessDirectionSub', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <span style={style}>{text}</span>
        </AutoTooltip>
    );
  });
  _this.voList.setColumnTemplate("financingDuration", (text, record, i) => {
    return (
      <div>
        {record.financingDurationStart}-{record.financingDurationEnd}
      </div>
    );
  });

  _this.voList.setColumnTemplate("pricingId", (text, record, i) => {
    return <a onClick={() => openDetail(record)}>{text}</a>;
  });
  _this.voList.setColumnTemplate("procId", (text, record, i) => {
    return <a onClick={() => openApplyDetail(record)}>{text}</a>;
  });
  _this.voList.setColFixed(['procId','pricingId','pricingName'], "left");

};

const operateRecord = () => {
  const row = _this.voList.getSelectedRow();
  if (!row) {
    return;
  }
  _this.$flexTabs.open("操作记录", "Pre/DiffPricing/OperateRecordList", {
    pricingId: row.pricingId,
  });
};

const openDetail = (record) => {
  const id = record.id;
  _this.$flexTabs.open("差异化定价详情", "Pre/DiffPricing/DiffPricingApplyFlowInfo", {
    id: id,
    readOnly: true,
  });
};

const deleteItem = () => {
  const row = _this.voList.getSelectedRow();
  if (!row || row.approvalStatus !== "presubmit") {
    _this.$Message.error("仅待提交状态允许删除！");
    return;
  }
  //当前用户Id
  let userId = cache.getUser().id;
  //判断是否为创建人
  //
  if (row.createdBy !== userId) {
    _this.$Message.error("仅允许删除自己创建的任务！");
    return;
  }
  _this.$Modal.confirm({
    title: "删除确认",
    content: "是否确定删除？",
    onOk: () => {
        _this.voList.invoke("deleteAfter", {id: row.id, procId: row.procId}).then((data) => {
        if (data) {
          _this.voList.deleteRow(row);
          _this.voList.refresh();
        }
      });
    },
  });
};

const scrapItem = () => {
  const row = _this.voList.getSelectedRow();
  if (!row) {
    _this.$Message.warn("请选中一条记录");
    return;
  }
  if (row.status !== "Valid") {
    _this.$Message.error("只能对已生效定价方案进行作废！");
    return;
  }
  var pricingName = row.pricingName;
  var pricingId = row.pricingId;
  _this.$Modal.confirm({
    title: "删除确认",
    content: "请确认是否作废【"+pricingId+"："+pricingName+"】？",
    onOk: () => {
        _this.voList.invoke("invalid", {id: row.id, procId: row.procId}).then((data) => {
        if (data) {
          _this.$Message.info('作废成功！');
          _this.voList.refresh();
        }
      });
    },
  });
};

const newAdd = () => {
  _this.voList.refresh().then(() => {
    //判断第一条数据创建人为自己、非变更数据且为待提交状态
    if (_this.voList.getData().length > 0) {
      const firstCurrCreatRow = _this.voList
        .getData()
        .find((item) => item.createdBy === user.id && item.isChange === 'N' && item.approvalStatus === 'presubmit');
      if (firstCurrCreatRow) {
        //判断版本是否为空或者0
        if (firstCurrCreatRow.reversion === 0 || !firstCurrCreatRow.reversion) {
          //打开这一条
          openEditView(firstCurrCreatRow);
          return;
        }
      }
    }

    _this.voList.invoke("startWorkFLow", {}).then((data) => {
    if (data && data.taskId) {
      _this.$flexTabs.open(
        "差异化定价详情",
        "Pre/DiffPricing/DiffPricingApplyProcessor",
        {
          record: {
            taskId: data.taskId,
          },
        }
      );
    }
  });
  });
};

const edit = () => {
  const row = _this.voList.getSelectedRow();
  openEditView(row);
};

const openEditView = (row) =>{
  _this.voList
    .invoke("getTaskId", { id: row.id })
    .then((data) => {
      if (data && data.taskId) {
        _this.$flexTabs.open(
          "差异化定价详情",
          "Pre/DiffPricing/DiffPricingApplyProcessor",
          {
            record: {
              taskId: data.taskId,
            },
          }
        );
      }
    })
    .catch((error) => {
      _this.$Message.error(error.message);
    });

}


const openApplyDetail = (row) => {
  let readOnly = true;
  _this.voList
      .invoke("getTaskIdAndType", { procId: row.procId })
      .then((data) => {
        if (data && data.taskId) {
          if (data.type==='1'){
            _this.$flexTabs.open(
                "差异化定价详情",
                "Pre/DiffPricing/DiffPricingApplyProcessor",
                {
                  record: {
                    taskId: data.taskId,
                    type: data.type,
                  },
                  readOnly:readOnly
                }
            );
          }else {
            _this.$flexTabs.open('差异化定价详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
              record:{taskId:data.taskId,
                type: data.type,},
              contextPath:'pre'
            });
          }
        }
      })
      .catch((error) => {
        _this.$Message.error(error.message);
      });
}

const change = () => {
  const row = _this.voList.getSelectedRow();
  if (!row || row.approvalStatus !== "finished") {
    _this.$Message.error("仅审批通过状态数据允许变更！");
    return;
  }
  _this.$openLoading()
  //判断是否存在变更的数据
  _this.voList
      .invoke("isChanging", {pricingId: row.pricingId})
      .then((data) => {
        if (!data) {
          _this.voList.invoke("startWorkFLow", {id: row.id, pricingId: row.pricingId, isChange: "Y"})
              .then((data) => {
                if (data && data.taskId) {
                  _this.$flexTabs.open("差异化定价变更详情",
                      "Pre/DiffPricing/DiffPricingApplyProcessor",
                      {
                        record: {
                          taskId: data.taskId,
                        },
                      }
                  );
                }
              }).catch(e => {
                _this.$Message.error(e.message);
          });
        } else {
          _this.$Message.warn('当前差异化定价'+row.pricingId+'存在在途变更！');
        }
      }).catch(e => {
        _this.$Message.error(e.message);
  });
  _this.$closeLoading()


};

const handleExport = () => {
  const dateStr = formatDate(new Date(), 'yyyy-MM-dd');
  _this.voList.exportExcel(true,'差异化定价'+dateStr);
};

const operation = () => {};

const dataReady = (voList) => {
  _this.voList = voList;
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _renderDiffPricing = () => {
  return (
    <DataTable
      dataFormId="diffpricing-PriceList"
      formReady={formReady}
      dataReady={dataReady}
      autoScroll={true}
      params={{}}
      pageSize={20}
      contextPath={"pre"}
      showToolTip={false}
    />
  );
};
</script>
<style lang="less"></style>
