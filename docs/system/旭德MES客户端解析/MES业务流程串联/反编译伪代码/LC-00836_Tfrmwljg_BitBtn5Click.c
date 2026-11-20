
void BitBtn5Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *in_stack_ffffffcc;
  undefined4 uVar2;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_24 = &UNK_0096e1cc;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  cVar1 = (**(code **)(**(int **)(param_1 + 0x34c) + 0xc4))();
  if (cVar1 == '\0') {
    uVar2 = 1;
    cVar1 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,param_1 + 0x3e4,&uStack_8);
    if (cVar1 != '\0') {
      (**(code **)(**(int **)(param_1 + 0x3bc) + 200))(*(int **)(param_1 + 0x3bc),1);
      in_stack_ffffffcc = (undefined4 *)&UNK_0096e1e0;
      FUN_00404c0c(&uStack_18,4);
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3c0),uStack_18);
    }
  }
  else {
    uVar2 = 0;
    in_stack_ffffffcc = &uStack_14;
    cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_c,param_1 + 1000,in_stack_ffffffcc,
                         &uStack_10);
    if (cVar1 != '\0') {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3c0),uStack_c);
      (**(code **)(**(int **)(param_1 + 0x3bc) + 200))(*(int **)(param_1 + 0x3bc),1);
    }
  }
  *in_FS_OFFSET = (int)in_stack_ffffffcc;
  FUN_004048b8(&uStack_18,5,uVar2,&UNK_0096e1d3);
  return;
}

