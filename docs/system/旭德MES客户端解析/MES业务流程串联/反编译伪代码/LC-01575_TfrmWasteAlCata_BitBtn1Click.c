
void BitBtn1Click(int param_1)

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
  puStack_1c = &UNK_009c23e1;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  puVar3 = &UNK_009c23f8;
  puVar2 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x340,puVar2,&uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x32c),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x328) + 200))(*(int **)(param_1 + 0x328),1);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_10,3,puVar3,&UNK_009c23e8);
  return;
}

