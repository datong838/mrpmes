
void BitBtn1Click(void)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined4 uVar3;
  int iStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_28 = &UNK_006e2bb3;
  iStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_2c;
  uVar3 = 0;
  puVar2 = &uStack_14;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,&uStack_c,puVar2,&uStack_10);
  if (cVar1 != '\0') {
    FUN_004095b4(uStack_8,&uStack_1c);
    FUN_004095b4(uStack_c,&uStack_20);
    FUN_00404c0c(&uStack_18,4);
    FUN_00451ab8(*(undefined4 *)(DAT_00a80424 + 0x334),uStack_18);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_20,7,uVar3,&UNK_006e2bba);
  return;
}

