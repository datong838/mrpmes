
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn2Click(int param_1)

{
  undefined4 uVar1;
  
  if (*(char *)(param_1 + 0x420) != '\0') {
    FUN_0044ab1c(&UNK_00881284,0,_UNK_00881278,0);
    return;
  }
  uVar1 = FUN_0046a8f4(PTR_PTR_00886640,1,param_1);
  *(undefined4 *)PTR_DAT_00a7e164 = uVar1;
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7e164,0);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7e164 + 0x304),&UNK_008812b8);
  (**(code **)(**(int **)PTR_DAT_00a7e164 + 0xe8))();
  return;
}

