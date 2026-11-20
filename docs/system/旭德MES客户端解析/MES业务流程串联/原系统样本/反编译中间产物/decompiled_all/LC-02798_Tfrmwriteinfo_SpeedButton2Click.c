
void SpeedButton2Click(undefined4 param_1)

{
  undefined4 uVar1;
  
  uVar1 = FUN_0046a8f4(PTR_PTR_007af114,1,param_1);
  *(undefined4 *)PTR_DAT_00a7de8c = uVar1;
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7de8c,0);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x304),&UNK_005efaf4);
  (**(code **)(**(int **)PTR_DAT_00a7de8c + 0xe8))();
  return;
}

