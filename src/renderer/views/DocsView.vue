<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">文档</h1>
        <p class="page-subtitle">接入新工具或排查任务时优先查看这些文档。</p>
      </div>
    </div>
    <el-card shadow="never">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="文档索引">docs/README.md</el-descriptions-item>
        <el-descriptions-item label="运行与调试">docs/run-and-debug.md</el-descriptions-item>
        <el-descriptions-item label="打包与分发">docs/packaging.md</el-descriptions-item>
        <el-descriptions-item label="任务 API">docs/task-api.md</el-descriptions-item>
        <el-descriptions-item label="Python 契约">docs/python-tool-contract.md</el-descriptions-item>
        <el-descriptions-item label="工具开发">docs/tool-development.md</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </section>
</template>
