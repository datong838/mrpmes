
void BitBtn3Click(int param_1)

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
  puStack_1c = &UNK_007ef8d6;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  puVar3 = &UNK_007ef8ec;
  puVar2 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,param_1 + 0x884,&uStack_8,puVar2,&uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x62c),*(undefined4 *)(param_1 + 0x884));
    FUN_004048e8(param_1 + 0x82c,uStack_8);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_10,3,puVar3,&UNK_007ef8dd);
  return;
}

