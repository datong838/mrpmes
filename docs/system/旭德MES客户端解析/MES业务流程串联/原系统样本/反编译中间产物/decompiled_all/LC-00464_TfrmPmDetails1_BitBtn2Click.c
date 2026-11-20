
void BitBtn2Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined *puVar3;
  int iStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_006ee0e1;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  puVar3 = &UNK_006ee0f8;
  puVar2 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x38c,puVar2,&uStack_c);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x370) + 200))(*(int **)(param_1 + 0x370),0);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x330),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x34c) + 200))(*(int **)(param_1 + 0x34c),0);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_10,3,puVar3,&UNK_006ee0e8);
  return;
}

