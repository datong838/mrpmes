
void BitBtn5Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_28;
  undefined *puStack_24;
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
  puStack_20 = &UNK_0095153f;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_24;
  cVar2 = (**(code **)(**(int **)(param_1 + 0x3c8) + 0xc4))();
  if (cVar2 == '\0') {
    uStack_28 = 1;
    cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,param_1 + 0x498,&uStack_14);
    if (cVar2 != '\0') {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3cc),uStack_14);
    }
  }
  else {
    uStack_28 = 0;
    cVar2 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x49c,&uStack_10,
                         &uStack_c);
    if (cVar2 != '\0') {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3cc),uStack_8);
    }
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_00951546;
  puStack_24 = &UNK_0095153e;
  FUN_004048b8(&uStack_14,4,puVar1);
  return;
}

