<template>
  <component :is='renderCredit'/>
</template>
<script lang='jsx' setup>
import {Button, Table} from "@amix/components";
import ExpandedRow from './ExpandedRow.vue';

const renderContent = ({text, record, index}) => {
  const obj = {
    children: text,
    props: {},
  };
  if (record.show) {
    obj.props.colSpan = 0;
  }
  return obj;
};
const state = reactive({
  data: [
    {
      key: 1,
      creditId: 1,
      customerName: 'a',
      lineCredit: '10000',
      startDayCredit: '',
      endDayCredit: '',
      pm: '张三',
      department: '业务部',
      voteOpinion: '同意',
      opinion: '同意',
      operation: '结论登记',
      rows: {
        creditId: 1,
        result: [{
          key: 1,
          creditId: 1,
          approvalNote: '授信期限',
          creditInfo: '授信信息',
          conclusion: '会议结论意见',
          memberView1: '委员意见1',
          memberView2: '委员意见1'
        },
          {
            key: 2,
            creditId: 1,
            approvalNote: '授信金额',
            creditInfo: '授信信息',
            conclusion: 'asdf',
            memberView1: 'fdsa',
            memberView2: 'fdsa'
          },
          {
            key: 3,
            creditId: '',
            approvalNote: '20000(授信金额)',
            conclusion: '',
            memberView1: '委员意见1',
            memberView2: '委员意见2'
          },
          {
            key: 4,
            creditId: '',
            approvalNote: '10000(授信金额)',
            conclusion: '',
            memberView1: '委员意见1',
            memberView2: '委员意见2'
          }, {
            key: 5,
            creditId: '委员综合意见',
            approvalNote: '',
            conclusion: '',
            memberView1: '委员意见1',
            memberView2: '委员意见2'
          }, {
            key: 6,
            creditId: '备注',
            note: ''
          }, {
            key: 7,
            creditId: '批复日期',
            approvalDate: ''
          }, {
            key: 8,
            creditId: '会议结论',
            conclusionMeeting: '',
            value: ["jack", "lucy", "Yiminghe"]
          }, {
            key: 9,
            creditId: '结论详情',
            conclusionDetail: ''
          }]
      }
    },
    {
      key: 2,
      creditId: 2,
      customerName: 'a',
      lineCredit: '10000',
      startDayCredit: '',
      endDayCredit: '',
      pm: '张三',
      department: '业务部',
      voteOpinion: '同意',
      opinion: '同意',
      operation: '结论登记',
      rows: {
        creditId: 2,
        result: [{
          key: 1,
          creditId: 2,
          approvalNote: 'fdsafa',
          conclusion: 'fdsa',
          memberView1: 'asdf',
          memberView2: 'fdsa'
        },
          {
            key: 2,
            creditId: 2,
            approvalNote: 'ffff',
            conclusion: 'asdf',
            memberView1: 'fdsa',
            memberView2: 'fdsa'
          },
          {
            key: 3,
            creditId: '',
            approvalNote: '20000',
            conclusion: '',
            memberView1: '委员意见1',
            memberView2: '委员意见2'
          },
          {
            key: 4,
            creditId: '',
            approvalNote: '10000',
            conclusion: '',
            memberView1: '委员意见1',
            memberView2: '委员意见2'
          }, {
            key: 5,
            creditId: '委员综合意见',
            approvalNote: '',
            conclusion: '',
            memberView1: '委员意见1',
            memberView2: '委员意见2'
          }, {
            key: 6,
            creditId: '备注',
            note: ''
          }, {
            key: 7,
            creditId: '批复日期',
            approvalDate: ''
          }, {
            key: 8,
            creditId: '会议结论',
            conclusionMeeting: '',
            value: ["jack", "lucy", "Yiminghe"]
          }, {
            key: 9,
            creditId: '结论详情',
            conclusionDetail: ''
          }]
      }
    }
  ],
  columns: [
    {
      title: '授信编号', dataIndex: 'creditId', key: 'creditId', customRender: ({text, record}) => {
        if (record.show) {
          return {
            children: <ExpandedRow key={record.creditId} data={record.rows} saveData={changeData}/>, //this.expandedRowRender(record.rows)
            props: {
              colSpan: state.columns.length
            }
          }
        } else {
          return <div>{text}</div>
        }
      }
    },
    {title: '客户名称', dataIndex: 'customerName', key: 'customerName', customRender: renderContent},
    {title: '授信额度（元）', dataIndex: 'lineCredit', key: 'lineCredit', customRender: renderContent},
    {title: '授信起始日', dataIndex: 'startDayCredit', key: 'startCredit', customRender: renderContent},
    {title: '授信到期日', dataIndex: 'endDayCredit', key: 'endCredit', customRender: renderContent},
    {title: '项目经理', dataIndex: 'pm', key: 'pm', customRender: renderContent},
    {title: '所属部门', dataIndex: 'department', key: 'department', customRender: renderContent},
    {title: '投票意见', dataIndex: 'voteOpinion', key: 'voteOpinion', customRender: renderContent},
    {title: '意见', dataIndex: 'opinion', key: 'opinion', customRender: renderContent},
    {
      title: '操作11', dataIndex: 'operation', key: 'operation', customRender: ({text, record}) => {

        if (record.show) {
          const obj = {
            children: text,
            props: {},
          };
          obj.props.colSpan = 0;
          return obj;
        } else {
          return <Button onClick={() => showExpendRows(record)}>{text}</Button>
        }
      }
    },
  ],
  num: 0
})
state.num = state.data.length;

const showExpendRows = (record) => {
  const data = state.data;
  if (record.flag) {
    data.map((item, index) => {
      if (item.parent === record.creditId) {
        data.splice(index, 1);
      }
    })
    state.data = [].concat(data)
    record.flag = !record.flag;

  } else {
    record.flag = true;
    let obj = {}
    data.map((item, index) => {
      if (item.creditId === record.creditId) {
        obj.parent = item.creditId;
        obj.key = ++state.num;
        obj.show = record.flag;
        obj.rows = item.rows;
        data.splice(index + 1, 0, obj)
      }
    });
    state.data = [].concat(data)
  }

};
const changeData = (creditId, result) => {
  const data = state.data;
  data.map((item) => {
    if (item.creditId === creditId) {
      item.rows = {creditId: item.creditId, result: result}
    }
  });
  state.data = data
}
const saveData = () => {
  let result = state.data;
  result.map((item, index) => {
    if (item.parent) {
      result.splice(index, 1)
    }
  })
}

const renderCredit = () => {

  return (
      <div>
        <div style={{width: '100%', margin: '10px 0', textAlign: 'center'}}><Button onClick={saveData}>保存</Button></div>
        <Table
            columns={state.columns}
            dataSource={state.data}
            pagination={false}
            bordered={true}
        />
      </div>
  );
}
</script>
