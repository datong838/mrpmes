
void BitBtn1Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined4 uVar3;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_20 = &UNK_0079a50d;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  uVar3 = 0;
  puVar2 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x3ec,puVar2,&uStack_c);
  if (cVar1 != '\0') {
    FUN_004095b4(uStack_8,&uStack_14);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x31c),uStack_14);
    (**(code **)(**(int **)(param_1 + 0x360) + 200))(*(int **)(param_1 + 0x360),1);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_14,4,uVar3,&UNK_0079a514);
  return;
}

