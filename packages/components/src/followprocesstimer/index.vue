<template>
  <div className="backgournd-grid-app">
    <div class="contentCurrent" id="contentCurrent"></div>
    <TeleportContainer />
  </div>
</template>

<script setup>
import { Graph } from '@antv/x6';
import { register, getTeleport } from '@antv/x6-vue-shape'// vue 画自定义节点组件的依赖插件
import { DagreLayout } from '@antv/layout';//层次布局
import BeautyNode from './components/BeautyNode.vue';//自定义节点组件
import PeriodNode from './components/PeriodNode.vue';//自定义左上角标组件


import { reactive } from 'vue';
const  _this  = getCurrentInstance().proxy;

const COMPONENT_NAME = 'RoFollowProcessTimer'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  id: {
    type: String
  }
})

//通用数据 
const nodeW = 188;//节点的固定宽度
const nodeH = 132;//节点的固定高度

//当前跟进
const diameter = 48;//开始 结束 节点的直径
const nodeAttrs = {
  body: {
    stroke: '#8f8f8f',
    strokeWidth: 1,
    fill: '#fff',
    rx: 6,
    ry: 6,
  },
};

//开始结束的样式
let startAttrs = {
  body: {
    stroke: '#4E5969',
    strokeWidth: 3,
    fill: '#fff',
    rx: 6,
    ry: 6,
  }
};

let activeSEAttrs = {
  body: {
    stroke: '#F53F3F',
    strokeWidth: 3,
    fill: '#fff',
    rx: 6,
    ry: 6,
  }
};

let activeEndSEAttrs = {
  body: {
    stroke: 'green',
    strokeWidth: 3,
    fill: '#fff',
    rx: 6,
    ry: 6,
  }
};

//边的样式
let lineAttrs = {
  line: {
    stroke: '#A5ABB4',
    strokeWidth: 2,
  },
};

//1.注册自定义节点【先注册，后面才可以引用并画到页面上】
register({
  shape: 'beautyNode',//定义节点的名字
  width: nodeW,
  height: nodeH,
  attrs: nodeAttrs,
  component: BeautyNode,//该节点对应的vue组件
})

register({
  shape: 'periodNode',//定义节点的名字
  component: PeriodNode,//该节点对应的vue组件
})

//2.获取透传容器【注意，需要放到 template 】
const TeleportContainer = getTeleport();

let state = reactive({
  dataList: null
});

//获取跟进数据
const getCaseCollTimeLine = () => {
  _this.$rest.get(`/collection/case/getCaseCollTimeLine/${props.id}`)
    .then(res => {
      if (res.data) {
        if (res.data.currentList && res.data.currentList.length > 0) {
          state.dataList = res.data.currentList[0];
          setStyle();
          drawProcess(state.dataList);
        }
      } else {
        _this.$Message.error('无跟进数据')
      }
    })
    .catch(error => {
      // 处理异常
      console.log(`/collection/case/getCaseCollTimeLine/${props.id}`, error);
    })
}

//初始化节点的样式
const setStyle = () => {
  state.dataList.nodes.forEach((node, index) => {
    if (node.type == 'node') {
      node.shape = 'beautyNode';
    }
    else {
      node.shape = 'circle';
      node.width = diameter,
        node.height = diameter,
        node.attrs = node.active == 1 ? node.type === 'end' ? activeEndSEAttrs : activeSEAttrs : startAttrs;//1 进行中的时候，显示红色
    }
  });
  state.dataList.edges.forEach((edge, index) => {
    edge.shape = 'edge';
    edge.attrs = lineAttrs;
  });
}

//把节点数据画到页面
const drawProcess = () => {
  // 新建画布
  const graph = new Graph({
    container: document.getElementById("contentCurrent"),
    interacting: function (cellView) {
      return { nodeMovable: false }
    },
    background: {
      color: '#F7F8FA',
    }
  })

  //使用层级布局(实现自动计算位置)
  const layout = new DagreLayout({
    type: 'dagre',
    rankdir: 'LR',
    align: undefined,//居中
    ranksep: 80,//层级之间的距离
    nodesep: 40,//节点之间的距离
  })
  const newModel = layout.layout(state.dataList);

  graph.fromJSON(newModel);//放到画布上 
  graph.centerContent(); //内容居中展示到画布
  graph.zoomToFit({ maxScale: 1 });//将画布中元素放大或缩小,让画布正好容纳所有元素.
  //加左上角标
  /*
  graph.addNode(
   {
     id: 'peroid1',
     shape: 'periodNode',
     x: 0,
     y:0,  
     data:{
       text:'第1期'
     }
   }
 )
 */
}

onMounted(() => {
  getCaseCollTimeLine();
})


</script>

<style lang="less" scoped>
.backgournd-grid-app {
  width: 100%;
  padding: 0;
  font-family: sans-serif;

  .contentCurrent {
    width: 100%;
    height: calc(100vh - 100px);
    margin-right: 8px;
    margin-left: 8px;
    border-radius: 5px;
    box-shadow: 0 12px 5px -10px rgb(0 0 0 / 10%), 0 0 4px 0 rgb(0 0 0 / 10%);
  }
}
</style>