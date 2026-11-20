
void BitBtn1Click(undefined4 param_1)

{
  undefined4 uVar1;
  
  uVar1 = FUN_0046a8f4(PTR_PTR_008dba9c,1,param_1);
  *(undefined4 *)PTR_DAT_00a7e008 = uVar1;
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7e008,1);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7e008 + 0x2f8),"abnormalprate");
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7e008,0);
  (**(code **)(**(int **)PTR_DAT_00a7e008 + 0xe8))();
  return;
}

